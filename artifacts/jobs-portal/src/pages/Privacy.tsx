import { Helmet } from "react-helmet-async";

export default function Privacy() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl prose prose-slate">
      <Helmet>
        <title>Privacy Policy — GovtJobs India</title>
        <meta name="description" content="Privacy Policy for GovtJobs India." />
      </Helmet>
      <h1>Privacy Policy</h1>
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Information We Collect</h2>
      <p>We collect information you provide directly to us, such as when you create an account, subscribe to our newsletter, submit a resume, or contact us for support.</p>
      
      <h2>2. How We Use Your Information</h2>
      <p>We use the information we collect to provide, maintain, and improve our services, communicate with you, and personalize your experience.</p>
      
      <h2>3. Data Security</h2>
      <p>We implement appropriate technical and organizational measures to protect the security of your personal information.</p>
      
      <h2>4. Contact Us</h2>
      <p>If you have any questions about this Privacy Policy, please contact us at support@govtjobs.in.</p>
    </div>
  );
}
