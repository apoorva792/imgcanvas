import React from 'react'

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">Effective Date: August 2025</p>

        <p className="mb-6">Alister (by Alaiy) respects your privacy and is committed to protecting your information.</p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">1. Information We Collect</h2>
        <ul className="list-disc pl-6 space-y-2 mb-6">
          <li>Contact information you provide (name, email).</li>
          <li>Account credentials you create with us.</li>
          <li>Usage analytics (how you interact with our app).</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-8 mb-3">2. How We Use Information</h2>
        <p className="mb-6">To provide listing optimization and ecommerce store management services to Amazon sellers.</p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">3. Data Security</h2>
        <p className="mb-6">We never share or collect your Amazon access keys, passwords, or sensitive account data.</p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">4. Data Sharing</h2>
        <ul className="list-disc pl-6 space-y-2 mb-6">
          <li>We do not sell or resell Amazon seller or customer data.</li>
          <li>Data is not shared with any third parties.</li>
          <li>Personally Identifiable Information (PII) from Amazon customers is processed only when required for authorized functions (e.g., merchant-fulfilled shipping, tax compliance).</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-8 mb-3">5. Your Rights</h2>
        <p className="mb-6">You may request access, correction, or deletion of your data by contacting us at <a className="text-indigo-600 hover:underline" href="mailto:apoorva@alaiy.com">apoorva@alaiy.com</a> or <a className="text-indigo-600 hover:underline" href="mailto:pradyun@alaiy.com">pradyun@alaiy.com</a>.</p>

        <h2 className="text-2xl font-semibold mt-8 mb-3">6. Contact</h2>
        <p>If you have any privacy-related concerns, please email us at <a className="text-indigo-600 hover:underline" href="mailto:apoorva@alaiy.com">apoorva@alaiy.com</a>.</p>
      </div>
    </div>
  )
}

export default PrivacyPolicy


