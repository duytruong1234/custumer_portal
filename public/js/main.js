$(document).ready(function() {
  $('#profileForm').on('submit', function(e) {
    e.preventDefault();
    
    const fullName = $('#full_name').val().trim();
    
    if (!fullName) {
      showAlert('Full name is required', 'danger');
      return;
    }
    
    $.ajax({
      url: '/api/profile/update',
      method: 'POST',
      data: { full_name: fullName },
      success: function(response) {
        if (response.success) {
          // Update the navbar name
          $('.navbar-text').text('Welcome, ' + response.full_name);
          showAlert(response.message, 'success');
        } else {
          showAlert(response.message, 'danger');
        }
      },
      error: function() {
        showAlert('An error occurred while updating profile', 'danger');
      }
    });
  });
});

function showAlert(message, type) {
  // Remove existing alerts
  $('.alert').remove();
  
  const alertHtml = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  </div>`;
  
  // Insert after the form
  $('#profileForm').after(alertHtml);
  
  // Auto-dismiss after 5 seconds
  setTimeout(function() {
    $('.alert').fadeOut();
  }, 5000);
}