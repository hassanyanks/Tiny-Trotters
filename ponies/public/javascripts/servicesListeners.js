
document.addEventListener('DOMContentLoaded', function () {

  const eventsViewBtns = document.querySelectorAll('[id^="view-all-events-btn"]');
  const singleEventViewBtns = document.querySelectorAll('[id^="view-event-btn"]');

    if (eventsViewBtns) {
        eventsViewBtns.forEach( function(button) {
            const eventPackageName = button.id.split('-btn-')[1];
            const form = document.querySelector(`form[id$="${eventPackageName}"]`);
            const payloadInput = document.querySelector(`input[id$="${eventPackageName}"]`);
            button.addEventListener('click', function() {
                payloadInput.value = button.dataset.events;
                form.submit();
            });
        });
    }


    if( singleEventViewBtns) {
        singleEventViewBtns.forEach( function(button) {
            const eventName = button.id.split('-btn-')[1];
            const form = document.querySelector(`form[id$="${eventName}"]`);
            const payloadInput = document.querySelector(`input[id$="${eventName}"]`);
            button.addEventListener('click', function() {
                payloadInput.value = button.dataset.event;
                //console.log(`event payload:  ${payloadInput.value}`);
                form.submit();
            });
        })
    }

});
