import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DemoBookedRequest {
  name: string;
  email: string;
}

// Send demo booked confirmation email via SMTP
const sendDemoBookedEmail = async (toEmail: string, name: string): Promise<void> => {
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
  const htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="margin:0;padding:0;background-color:#fafafa;"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background-color:#fafafa;"><tr><td style="padding:48px 24px;"><table role="presentation" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background-color:#ffffff;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,0.08);"><tr><td style="padding:48px 40px 40px 40px;"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;"><tr><td style="padding-bottom:32px;border-bottom:1px solid #f0f0f0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="vertical-align:middle;padding-right:12px;"><img src="${logoUrl}" alt="Partly" width="40" height="40" style="display:block;border:0;outline:none;text-decoration:none;"></td><td style="vertical-align:middle;"><span style="font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:26px;font-weight:800;color:#0a0a0a;letter-spacing:-0.5px;">PARTLY</span></td></tr></table></td></tr><tr><td style="padding-top:32px;"><p style="font-family:Georgia,'Times New Roman',serif;font-size:18px;color:#1a1a1a;margin:0 0 24px 0;line-height:1.6;">Hi ${firstName},</p><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#4a4a4a;margin:0 0 20px 0;line-height:1.7;">Thank you for booking time with Partly. We are excited to show you how it works.</p><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#4a4a4a;margin:0 0 20px 0;line-height:1.7;">We will walk through how Partly helps teams generate accurate, SEO-optimized product content from SKUs and specs, and learn more about your current catalog workflow.</p><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#4a4a4a;margin:0 0 32px 0;line-height:1.7;">You will receive a calendar invite with all the details. No preparation is needed on your end.</p><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#4a4a4a;margin:0 0 32px 0;line-height:1.7;">We look forward to the conversation.</p><p style="font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#1a1a1a;margin:0 0 4px 0;">Warmly,</p><p style="font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:600;color:#1a1a1a;margin:0;">Team Partly</p></td></tr></table></td></tr></table><table role="presentation" cellpadding="0" cellspacing="0" style="max-width:520px;margin:24px auto 0 auto;"><tr><td style="text-align:center;"><p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;color:#9ca3af;margin:0;">© 2026 Partly · San Francisco, CA</p></td></tr></table></td></tr></table></body></html>`;

  await client.send({
    from: "zareef@partly.solutions",
    to: toEmail,
    subject: "Your Partly Demo Is Locked In",
    content: "auto",
    html: htmlContent,
  });

  await client.close();
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: DemoBookedRequest = await req.json();

    if (!data.email || !data.name) {
      return new Response(
        JSON.stringify({ error: "Name and email are required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    console.log("Sending demo booked confirmation to:", data.email);

    await sendDemoBookedEmail(data.email, data.name);

    console.log("Demo booked email sent successfully");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in demo-booked function:", error.message);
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
