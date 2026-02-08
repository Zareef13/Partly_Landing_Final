import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WaitlistRequest {
  name: string;
  email: string;
  company?: string;
  role?: string;
  bottleneck?: string;
  requestType?: string; // "different_time" for fallback requests
}

interface GoogleServiceAccount {
  client_email: string;
  private_key: string;
}

// HTML escape function to prevent XSS in email
const escapeHtml = (str: string): string => {
  if (!str) return "";
  return str.replace(/[&<>"']/g, (c) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return entities[c] || c;
  });
};

// Format timestamp to readable format: "January 25, 2026 at 10:56 PM PST"
const formatTimestamp = (date: Date): string => {
  return date.toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Los_Angeles",
    timeZoneName: "short",
  });
};

// Input validation
const validateInput = (data: WaitlistRequest): { valid: boolean; error?: string } => {
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email || !emailRegex.test(data.email)) {
    return { valid: false, error: "Invalid email format" };
  }
  if (data.email.length > 255) {
    return { valid: false, error: "Email must be less than 255 characters" };
  }

  // Name validation
  if (!data.name || data.name.trim().length === 0) {
    return { valid: false, error: "Name is required" };
  }
  if (data.name.length > 100) {
    return { valid: false, error: "Name must be less than 100 characters" };
  }

  // Optional field length limits
  if (data.company && data.company.length > 200) {
    return { valid: false, error: "Company must be less than 200 characters" };
  }
  if (data.role && data.role.length > 100) {
    return { valid: false, error: "Role must be less than 100 characters" };
  }
  if (data.bottleneck && data.bottleneck.length > 1000) {
    return { valid: false, error: "Bottleneck description must be less than 1000 characters" };
  }

  return { valid: true };
};

// Base64URL encode for JWT
const base64urlEncode = (data: string | Uint8Array): string => {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

// Create JWT for Google API authentication
const createGoogleJWT = async (serviceAccount: GoogleServiceAccount): Promise<string> => {
  const header = {
    alg: "RS256",
    typ: "JWT",
  };

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/spreadsheets",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };

  const headerB64 = base64urlEncode(JSON.stringify(header));
  const payloadB64 = base64urlEncode(JSON.stringify(payload));
  const unsignedToken = `${headerB64}.${payloadB64}`;

  // Import the private key
  const pemContents = serviceAccount.private_key
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\n/g, "");
  
  const binaryKey = Uint8Array.from(atob(pemContents), (c) => c.charCodeAt(0));
  
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  // Sign the token
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(unsignedToken)
  );

  const signatureB64 = base64urlEncode(new Uint8Array(signature));
  return `${unsignedToken}.${signatureB64}`;
};

// Get Google access token
const getGoogleAccessToken = async (serviceAccount: GoogleServiceAccount): Promise<string> => {
  const jwt = await createGoogleJWT(serviceAccount);
  
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get access token: ${error}`);
  }

  const data = await response.json();
  return data.access_token;
};

// Append row to Google Sheet
const appendToGoogleSheet = async (
  accessToken: string,
  spreadsheetId: string,
  values: string[]
): Promise<void> => {
  const range = "Sheet1!A:G"; // Columns: Timestamp, Name, Work Email, Company, Role, Bottleneck, Request Type
  
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        values: [values],
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to append to sheet: ${error}`);
  }
};

// Send confirmation email via SMTP (Waitlist or Fallback Signup)
const sendConfirmationEmail = async (toEmail: string, name: string): Promise<void> => {
  const SMTP_HOST = Deno.env.get("SMTP_HOST");
  const SMTP_PORT = Deno.env.get("SMTP_PORT");
  const SMTP_USER = Deno.env.get("SMTP_USER");
  const SMTP_PASS = Deno.env.get("SMTP_PASS");

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP credentials not configured");
  }

  const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");

  const client = new SMTPClient({
    connection: {
      hostname: SMTP_HOST,
      port: parseInt(SMTP_PORT, 10),
      tls: true,
      auth: {
        username: SMTP_USER,
        password: SMTP_PASS,
      },
    },
  });

  const safeName = name.replace(/[<>&"']/g, "");
  const firstName = safeName.split(" ")[0];

  // Logo URL for email - using published URL for reliability
  const logoUrl = "https://sku-to-story.lovable.app/partly-logo.png";

  // Single-line HTML to avoid =20 encoding issues - with logo header
  const htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="margin:0;padding:0;background-color:#fafafa;"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background-color:#fafafa;"><tr><td style="padding:48px 24px;"><table role="presentation" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background-color:#ffffff;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,0.08);"><tr><td style="padding:48px 40px 40px 40px;"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;"><tr><td style="padding-bottom:32px;border-bottom:1px solid #f0f0f0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="vertical-align:middle;padding-right:12px;"><img src="${logoUrl}" alt="Partly" width="40" height="40" style="display:block;border:0;outline:none;text-decoration:none;"></td><td style="vertical-align:middle;"><span style="font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:26px;font-weight:800;color:#0a0a0a;letter-spacing:-0.5px;">PARTLY</span></td></tr></table></td></tr><tr><td style="padding-top:32px;"><p style="font-family:Georgia,'Times New Roman',serif;font-size:18px;color:#1a1a1a;margin:0 0 24px 0;line-height:1.6;">Hi ${firstName},</p><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#4a4a4a;margin:0 0 20px 0;line-height:1.7;">Thank you for signing up. We appreciate your interest in Partly.</p><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#4a4a4a;margin:0 0 20px 0;line-height:1.7;">Someone from our team will reach out to you personally as soon as possible to schedule a time that works best for you.</p><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#4a4a4a;margin:0 0 32px 0;line-height:1.7;">We look forward to meeting with you and learning more about your catalog workflow.</p><p style="font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#1a1a1a;margin:0 0 4px 0;">Warmly,</p><p style="font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:600;color:#1a1a1a;margin:0;">Team Partly</p></td></tr></table></td></tr></table><table role="presentation" cellpadding="0" cellspacing="0" style="max-width:520px;margin:24px auto 0 auto;"><tr><td style="text-align:center;"><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;color:#9ca3af;margin:0;">© 2026 Partly · San Francisco, CA</p></td></tr></table></td></tr></table></body></html>`;

  await client.send({
    from: "zareef@partly.solutions",
    to: toEmail,
    subject: "Thanks for Your Interest in Partly!",
    content: "auto",
    html: htmlContent,
  });

  await client.close();
};

// Send internal notification email via SMTP
const sendInternalNotificationEmail = async (
  name: string,
  email: string,
  company: string,
  role: string,
  bottleneck: string,
  timestamp: string
): Promise<void> => {
  const SMTP_HOST = Deno.env.get("SMTP_HOST");
  const SMTP_PORT = Deno.env.get("SMTP_PORT");
  const SMTP_USER = Deno.env.get("SMTP_USER");
  const SMTP_PASS = Deno.env.get("SMTP_PASS");

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP credentials not configured");
  }

  const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");

  const client = new SMTPClient({
    connection: {
      hostname: SMTP_HOST,
      port: parseInt(SMTP_PORT, 10),
      tls: true,
      auth: {
        username: SMTP_USER,
        password: SMTP_PASS,
      },
    },
  });

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeCompany = escapeHtml(company || "—");
  const safeRole = escapeHtml(role || "—");
  const safeBottleneck = escapeHtml(bottleneck || "—");
  const safeTimestamp = escapeHtml(timestamp);

  await client.send({
    from: "zareef@partly.solutions",
    to: ["zareef13@stanford.edu", "shbajaj@stanford.edu", "shantanu.prakash@stanford.edu"],
    subject: "New Waitlist Signup - Partly",
    content: "auto",
    html: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background:#0f172a; padding:40px;">
  <div style="max-width:640px; margin:auto; background:#111827; border-radius:12px; padding:32px; color:#e5e7eb;">
    <h1 style="font-size:28px; margin-bottom:28px; color:white;">
      New Waitlist Signup
    </h1>
    <div style="border-top:1px solid #374151; padding:16px 0;">
      <div style="color:#9ca3af; font-size:14px;">Name</div>
      <div style="font-size:18px;">${safeName}</div>
    </div>
    <div style="border-top:1px solid #374151; padding:16px 0;">
      <div style="color:#9ca3af; font-size:14px;">Work Email</div>
      <div style="font-size:18px;">${safeEmail}</div>
    </div>
    <div style="border-top:1px solid #374151; padding:16px 0;">
      <div style="color:#9ca3af; font-size:14px;">Company</div>
      <div style="font-size:18px;">${safeCompany}</div>
    </div>
    <div style="border-top:1px solid #374151; padding:16px 0;">
      <div style="color:#9ca3af; font-size:14px;">Role</div>
      <div style="font-size:18px;">${safeRole}</div>
    </div>
    <div style="border-top:1px solid #374151; padding:16px 0;">
      <div style="color:#9ca3af; font-size:14px;">Biggest Content Bottleneck</div>
      <div style="font-size:18px;">${safeBottleneck}</div>
    </div>
    <div style="border-top:1px solid #374151; padding:16px 0;">
      <div style="color:#9ca3af; font-size:14px;">Timestamp</div>
      <div style="font-size:16px;">${safeTimestamp}</div>
    </div>
  </div>
</div>`,
  });

  await client.close();
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: WaitlistRequest = await req.json();

    // Validate input
    const validation = validateInput(data);
    if (!validation.valid) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Sanitize inputs for HTML
    const safeName = escapeHtml(data.name);
    const safeEmail = escapeHtml(data.email);
    const safeCompany = escapeHtml(data.company || "");
    const safeRole = escapeHtml(data.role || "");
    const safeBottleneck = escapeHtml(data.bottleneck || "");

    console.log("Received waitlist signup for:", safeEmail);

    // Append to Google Sheet (this is fast, we wait for it)
    const GOOGLE_SERVICE_ACCOUNT = Deno.env.get("Google_Service_Account");
    const SPREADSHEET_ID = "1d-qpUprLe4Xtw3_oaa3WH7kZRb0venJ748rM4mdpiBg";
    
    let sheetAppendSuccess = false;
    const now = new Date();
    const formattedTimestamp = formatTimestamp(now);
    
    if (GOOGLE_SERVICE_ACCOUNT) {
      try {
        const serviceAccount: GoogleServiceAccount = JSON.parse(GOOGLE_SERVICE_ACCOUNT);
        const accessToken = await getGoogleAccessToken(serviceAccount);
        
        // Create row with: Timestamp, Name, Work Email, Company, Role, Bottleneck, Request Type
        const rowValues = [
          formattedTimestamp,
          data.name,
          data.email,
          data.company || "",
          data.role || "",
          data.bottleneck || "",
          data.requestType === "different_time" ? "Requested Different Time" : "Direct Signup",
        ];
        
        await appendToGoogleSheet(accessToken, SPREADSHEET_ID, rowValues);
        console.log("Successfully appended to Google Sheet");
        sheetAppendSuccess = true;
      } catch (sheetError: any) {
        console.error("Google Sheets error:", sheetError.message);
      }
    } else {
      console.warn("Google_Service_Account secret not configured");
    }

    // If sheet append succeeded, fire off emails in background (don't await)
    if (sheetAppendSuccess) {
      // Send both emails in parallel without blocking the response
      Promise.all([
        sendConfirmationEmail(data.email, data.name)
          .then(() => console.log("Confirmation email sent successfully"))
          .catch((err: any) => console.error("Confirmation email error:", err.message)),
        sendInternalNotificationEmail(
          data.name,
          data.email,
          data.company || "",
          data.role || "",
          data.bottleneck || "",
          formattedTimestamp
        )
          .then(() => console.log("Internal notification email sent successfully"))
          .catch((err: any) => console.error("Internal notification email error:", err.message)),
      ]);
    }

    console.log("Waitlist signup processed successfully");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in waitlist function:", error.message);
    return new Response(
      JSON.stringify({ error: "An error occurred processing your request" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
