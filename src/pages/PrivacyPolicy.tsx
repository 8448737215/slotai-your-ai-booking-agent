import { Link } from "react-router-dom";
import { ArrowLeft, Zap } from "lucide-react";

export default function PrivacyPolicy() {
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
        <h1 className="font-heading text-3xl sm:text-4xl mb-2">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-10">Last updated: March 8, 2026</p>

        <div className="prose prose-sm max-w-none space-y-8 text-muted-foreground [&_h2]:text-foreground [&_h2]:font-heading [&_h2]:text-xl [&_h2]:mt-10 [&_h2]:mb-3 [&_strong]:text-foreground">

          <p>SlotAI ("we", "our", "us") operates the SlotAI platform, including the website, dashboard, chat widget, and voice agent services. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our services.</p>

          <h2>1. Information We Collect</h2>
          <p><strong>Account Information:</strong> When you create an account, we collect your name, email address, business name, website URL, phone number, and industry type.</p>
          <p><strong>Business Data:</strong> We collect information you provide about your business, including services offered, pricing, operating hours, and availability schedules.</p>
          <p><strong>Customer Interaction Data:</strong> When visitors interact with the SlotAI chat widget or voice agent on your website, we collect conversation transcripts, appointment details (name, email, phone, preferred date/time), and call recordings (for voice agent users).</p>
          <p><strong>Website Content:</strong> We crawl and index the content of your website to train your AI agent. This includes text content, service descriptions, FAQs, and other publicly available information on your site.</p>
          <p><strong>Usage Data:</strong> We automatically collect device information, IP addresses, browser type, pages visited, and interaction patterns within our dashboard and services.</p>
          <p><strong>Cookies:</strong> We use essential cookies for authentication and session management, and analytics cookies to improve our services.</p>

          <h2>2. How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>To provide and maintain the SlotAI platform and services</li>
            <li>To train and improve your AI chat and voice agent</li>
            <li>To process and manage appointment bookings</li>
            <li>To send appointment reminders and notifications</li>
            <li>To provide customer support and respond to inquiries</li>
            <li>To analyze usage patterns and improve our services</li>
            <li>To detect and prevent fraud, abuse, or security incidents</li>
            <li>To comply with legal obligations</li>
          </ul>

          <h2>3. Data Sharing & Disclosure</h2>
          <p>We do <strong>not</strong> sell your personal data or your customers' data to third parties. We may share data with:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Service Providers:</strong> Including cloud hosting (Supabase), AI model providers (OpenAI), and voice services (Vapi) — strictly for operating our services</li>
            <li><strong>Legal Requirements:</strong> When required by law, court order, or governmental authority</li>
            <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
          </ul>

          <h2>4. Data Security</h2>
          <p>We implement industry-standard security measures including:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>AES-256 encryption for data at rest</li>
            <li>TLS 1.3 encryption for data in transit</li>
            <li>Row-level security policies on all database tables</li>
            <li>Regular security audits and vulnerability assessments</li>
            <li>Secure authentication with bcrypt password hashing</li>
          </ul>

          <h2>5. Data Retention</h2>
          <p>We retain your account data for as long as your account is active. Conversation data and call recordings are retained for 12 months unless you request earlier deletion. Upon account deletion, all associated data is permanently removed within 30 days.</p>

          <h2>6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Access</strong> your personal data and request a copy</li>
            <li><strong>Correct</strong> inaccurate or incomplete data</li>
            <li><strong>Delete</strong> your account and all associated data</li>
            <li><strong>Export</strong> your data in a portable format</li>
            <li><strong>Restrict</strong> processing of your data</li>
            <li><strong>Object</strong> to certain data processing activities</li>
          </ul>

          <h2>7. GDPR Compliance</h2>
          <p>For users in the European Economic Area (EEA), we process data under the following legal bases: contract performance, legitimate interest, consent, and legal obligation. You may exercise your GDPR rights by contacting us at the details below.</p>

          <h2>8. Children's Privacy</h2>
          <p>Our services are not intended for individuals under 18 years of age. We do not knowingly collect personal information from children.</p>

          <h2>9. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. We will notify you of any material changes via email or a prominent notice on our platform.</p>

          <h2>10. Contact Us</h2>
          <p>If you have questions about this Privacy Policy or wish to exercise your rights, contact us at:</p>
          <ul className="list-none space-y-1">
            <li><strong>Email:</strong> privacy@slotai.app</li>
            <li><strong>Instagram:</strong> <a href="https://www.instagram.com/pritam_patel_01/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">@pritam_patel_01</a></li>
          </ul>
        </div>
      </article>
    </div>
  );
}
