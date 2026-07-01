import { Helmet } from "react-helmet-async";

export default function Disclaimer() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl prose prose-slate">
      <Helmet>
        <title>Disclaimer — GovtJobs India</title>
        <meta name="description" content="Disclaimer regarding the use of GovtJobs India." />
      </Helmet>
      <h1>Disclaimer</h1>
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>Not an Official Government Website</h2>
      <p><strong>IMPORTANT:</strong> Govt & PSU Jobs Portal is an independent platform and is NOT affiliated with, endorsed by, or representing any Government agency, department, or organization in India.</p>
      
      <h2>Information Accuracy</h2>
      <p>While we strive to provide accurate and up-to-date information by sourcing from official websites, we cannot guarantee the complete accuracy of every job posting. Users are strongly advised to verify details from the respective official notifications and websites before applying.</p>
      
      <h2>Liability</h2>
      <p>We are not responsible for any errors, omissions, or consequences arising from the use of information provided on this portal.</p>
    </div>
  );
}
