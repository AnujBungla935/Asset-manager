import { Helmet } from "react-helmet-async";

export default function CookiePolicy() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl prose prose-slate">
      <Helmet>
        <title>Cookie Policy — GovtJobs India</title>
        <meta name="description" content="Cookie Policy for GovtJobs India - understanding how we use cookies." />
      </Helmet>
      <h1>Cookie Policy</h1>
      <p>Last updated: July 2025</p>
      
      <h2>1. What Are Cookies</h2>
      <p>Cookies are small text files that are stored on your device when you visit our website. They help us make the website work properly, make it more secure, and provide a better user experience.</p>
      
      <h2>2. How We Use Cookies</h2>
      <p>We use cookies for the following purposes:</p>
      <ul>
        <li><strong>Essential Cookies:</strong> These cookies are strictly necessary to provide you with services available through our website and to use some of its features, such as accessing secure areas.</li>
        <li><strong>Session Cookies:</strong> Used to maintain your session state while you are logged in.</li>
        <li><strong>Analytics Cookies:</strong> We use analytics cookies to understand how our visitors use the site, helping us to improve its design and functionality.</li>
      </ul>
      
      <h2>3. How to Disable Cookies</h2>
      <p>You can manage or disable cookies at any time through your browser settings. Most browsers allow you to refuse to accept cookies and to delete cookies. The methods for doing so vary from browser to browser, and from version to version.</p>
      <p>Please note that if you delete or disable our cookies, you may experience interruptions or limited functionality in certain areas of the website.</p>
    </div>
  );
}