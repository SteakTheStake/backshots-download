const joke = document.querySelector('.age');
joke.hidden = false;
joke.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => { joke.hidden = true; });
});

const marks = document.querySelectorAll('.marks button');
marks.forEach((button, index) => {
  button.addEventListener('click', () => {
    const figure = button.closest('figure');
    const eventTime = button.querySelector('time').textContent;
    const lead = Math.max(0, Number(eventTime.slice(-2)) - 10);
    figure.dataset.frame = index;
    figure.querySelector('figcaption b').textContent = '00:' + String(lead).padStart(2, '0');
    marks.forEach(mark => mark.setAttribute('aria-pressed', String(button === mark)));
  });
});

