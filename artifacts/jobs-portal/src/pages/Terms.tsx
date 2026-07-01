import { Helmet } from "react-helmet-async";

export default function Terms() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl prose prose-slate">
      <Helmet>
        <title>Terms & Conditions — GovtJobs India</title>
        <meta name="description" content="Terms and conditions for using GovtJobs India." />
      </Helmet>
      <h1>Terms & Conditions</h1>
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Acceptance of Terms</h2>
      <p>By accessing or using Govt & PSU Jobs Portal, you agree to be bound by these Terms & Conditions.</p>
      
      <h2>2. Use of Service</h2>
      <p>You agree to use our services only for lawful purposes and in accordance with these Terms.</p>
      
      <h2>3. User Accounts</h2>
      <p>You are responsible for safeguarding your account credentials and for all activities that occur under your account.</p>
      
      <h2>4. Modifications</h2>
      <p>We reserve the right to modify these terms at any time. Continued use of the service constitutes acceptance of the new terms.</p>
    </div>
  );
}
