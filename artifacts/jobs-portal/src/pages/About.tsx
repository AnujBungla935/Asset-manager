import { Helmet } from "react-helmet-async";

export default function About() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl prose prose-slate">
      <Helmet>
        <title>About Us — GovtJobs India</title>
        <meta name="description" content="Learn more about GovtJobs India, your trusted portal for government jobs." />
      </Helmet>
      <h1>About Us</h1>
      
      <p className="lead">Govt & PSU Jobs Portal is India's premier destination for discovering stable, secure, and rewarding careers in the public sector.</p>
      
      <h2>Our Mission</h2>
      <p>Our mission is to bridge the gap between job seekers and government opportunities by providing a unified, reliable, and accessible platform. We believe that finding life-changing career opportunities shouldn't be a struggle through fragmented information.</p>
      
      <h2>What We Do</h2>
      <ul>
        <li>Aggregate job notifications from hundreds of government departments and PSUs.</li>
        <li>Categorize and organize data to make it easily searchable.</li>
        <li>Provide timely alerts and updates to our registered users.</li>
        <li>Offer a secure platform for candidates to submit their profiles for consideration by partnering organizations.</li>
      </ul>
      
      <h2>Our Vision</h2>
      <p>We envision an India where every eligible citizen has equal access to information about public sector employment, empowering them to build secure futures for themselves and their families.</p>
    </div>
  );
}
