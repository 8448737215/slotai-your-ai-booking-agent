import { Link } from "react-router-dom";
import { ArrowLeft, Zap } from "lucide-react";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1">
            <Zap className="w-4 h-4" />
            <span className="font-heading text-lg">Slot</span>
            <span className="font-mono font-medium text-lg">AI</span>
          </Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
        </div>
      </nav>

      <article className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="font-heading text-3xl sm:text-4xl mb-2">Terms of Service</h1>
        <p className="text-sm text-muted-foreground mb-10">Last updated: March 8, 2026</p>

        <div className="prose prose-sm max-w-none space-y-8 text-muted-foreground [&_h2]:text-foreground [&_h2]:font-heading [&_h2]:text-xl [&_h2]:mt-10 [&_h2]:mb-3 [&_strong]:text-foreground">

          <p>These Terms of Service ("Terms") govern your use of the SlotAI platform, including the website at slotai.app, the dashboard, chat widget, voice agent, and all related services (collectively, the "Service") operated by SlotAI ("we", "our", "us").</p>
          <p>By accessing or using the Service, you agree to be bound by these Terms. If you do not agree, do not use the Service.</p>

          <h2>1. Account Registration</h2>
          <p>To use SlotAI, you must create an account and provide accurate, complete information. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must be at least 18 years old and have the legal authority to bind the business entity you represent.</p>

          <h2>2. Service Description</h2>
          <p>SlotAI provides an AI-powered customer engagement platform that includes:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>AI Chat Widget:</strong> An embeddable chatbot trained on your website content to answer customer queries and book appointments</li>
            <li><strong>AI Voice Agent:</strong> An AI-powered phone agent that handles incoming calls, answers questions, and schedules bookings</li>
            <li><strong>Appointment Management:</strong> Automated scheduling, reminders, and calendar management</li>
            <li><strong>Analytics Dashboard:</strong> Insights into customer interactions, conversion rates, and booking trends</li>
          </ul>

          <h2>3. Acceptable Use</h2>
          <p>You agree <strong>not</strong> to:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Use the Service for any unlawful purpose or in violation of any applicable laws</li>
            <li>Impersonate any person or entity or misrepresent your affiliation</li>
            <li>Transmit harmful, offensive, or misleading content through the AI agent</li>
            <li>Attempt to reverse-engineer, decompile, or hack the Service</li>
            <li>Use the Service to send spam, unsolicited communications, or phishing attempts</li>
            <li>Interfere with or disrupt the Service or its infrastructure</li>
            <li>Scrape, crawl, or harvest data from the Service beyond your own account data</li>
            <li>Resell or redistribute the Service without our written consent</li>
          </ul>

          <h2>4. Subscription & Billing</h2>
          <p><strong>Free Plan:</strong> We offer a free tier with limited features. No credit card is required.</p>
          <p><strong>Paid Plans:</strong> Paid subscriptions are billed monthly or annually as selected. Prices are displayed on our pricing page and may change with 30 days' notice.</p>
          <p><strong>Refunds:</strong> We offer a 14-day money-back guarantee on paid plans. After 14 days, no refunds will be issued for the current billing period.</p>
          <p><strong>Cancellation:</strong> You may cancel your subscription at any time from your dashboard. Your access continues until the end of the current billing period.</p>

          <h2>5. Intellectual Property</h2>
          <p><strong>Our IP:</strong> The Service, including all software, design, branding, and documentation, is owned by SlotAI and protected by intellectual property laws. You are granted a limited, non-exclusive, non-transferable license to use the Service.</p>
          <p><strong>Your Content:</strong> You retain ownership of all content you provide (business information, website data, etc.). By using the Service, you grant us a license to process, store, and use this content solely for providing the Service.</p>
          <p><strong>AI-Generated Content:</strong> Responses generated by the AI agent are provided "as-is." You are responsible for reviewing and ensuring the accuracy of AI-generated responses to your customers.</p>

          <h2>6. Data & Privacy</h2>
          <p>Your use of the Service is also governed by our <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>. You are responsible for obtaining necessary consents from your customers before their data is processed through SlotAI.</p>

          <h2>7. Service Availability & SLA</h2>
          <p>We strive for 99.9% uptime but do not guarantee uninterrupted service. We are not liable for any downtime, data loss, or service interruptions caused by factors beyond our reasonable control, including third-party service outages, natural disasters, or cyberattacks.</p>

          <h2>8. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, SlotAI shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, business opportunities, or goodwill, arising from your use of the Service. Our total liability shall not exceed the amount you paid us in the 12 months preceding the claim.</p>

          <h2>9. Indemnification</h2>
          <p>You agree to indemnify and hold harmless SlotAI, its officers, employees, and agents from any claims, damages, losses, or expenses arising from your use of the Service, your violation of these Terms, or your violation of any third-party rights.</p>

          <h2>10. Termination</h2>
          <p>We may suspend or terminate your account if you violate these Terms, engage in fraudulent activity, or fail to pay applicable fees. Upon termination, your right to use the Service ceases immediately. We will retain your data for 30 days post-termination, after which it will be permanently deleted.</p>

          <h2>11. Modifications</h2>
          <p>We reserve the right to modify these Terms at any time. Material changes will be communicated via email or in-app notification at least 30 days before taking effect. Continued use of the Service after changes constitutes acceptance.</p>

          <h2>12. Governing Law</h2>
          <p>These Terms are governed by and construed in accordance with the laws of India. Any disputes shall be resolved through binding arbitration in accordance with applicable arbitration rules, or in the courts of competent jurisdiction in India.</p>

          <h2>13. Contact Us</h2>
          <p>For questions about these Terms, contact us at:</p>
          <ul className="list-none space-y-1">
            <li><strong>Email:</strong> legal@slotai.app</li>
            <li><strong>Instagram:</strong> <a href="https://www.instagram.com/pritam_patel_01/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">@pritam_patel_01</a></li>
          </ul>
        </div>
      </article>
    </div>
  );
}
