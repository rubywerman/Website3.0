import React from 'react';

function PrivacyNote() {
  return (
    <footer className="privacy-note">
      <details>
        <summary>Privacy</summary>
        <p>
          I use Google Analytics cookies to count visits.{' '}
          <a href="https://www.google.com/policies/privacy/partners/" target="_blank" rel="noopener noreferrer">
            How Google uses this data
          </a>
          . Videos load from TikTok, which may collect data too.
        </p>
      </details>
    </footer>
  );
}

export default PrivacyNote;
