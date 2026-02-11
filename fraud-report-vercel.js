// Handle form submission for Vercel deployment
document.getElementById('fraudForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const form = e.target;
  const submitBtn = form.querySelector('.submit-btn');
  const originalText = submitBtn.textContent;
  
  // Show loading state
  submitBtn.textContent = 'Submitting...';
  submitBtn.disabled = true;
  
  // Collect form data
  const formData = {
    name: document.getElementById('name').value,
    address: document.getElementById('address').value,
    dob: document.getElementById('dob').value,
    phone: document.getElementById('phone').value,
    fraudsterContact: document.getElementById('fraudsterContact').value,
    howLongKnown: document.getElementById('howLongKnown').value,
    totalPaid: document.getElementById('totalPaid').value,
    complaints: document.getElementById('complaints').value
  };
  
  try {
    // Send to Vercel serverless function
    const response = await fetch('/api/submit-fraud-report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    
    const result = await response.json();
    
    if (response.ok && result.success) {
      // Show success message
      document.getElementById('successMessage').style.display = 'flex';
      // Reset form
      form.reset();
    } else {
      throw new Error(result.message || 'Submission failed');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('There was an error submitting your report. Please try again.');
  } finally {
    // Restore button state
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
});

// Close success message
function closeSuccess() {
  document.getElementById('successMessage').style.display = 'none';
}

// Close success message when clicking outside
document.getElementById('successMessage').addEventListener('click', function(e) {
  if (e.target === this) {
    closeSuccess();
  }
});