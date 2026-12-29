// Add verified installations here, with photos in assets/projects/.
// {file:'photo.webp',model:'...',ru:{city:'...',work:'...'},ro:{city:'...',work:'...'}}
(() => {
  const installations = [];
  const lang = document.documentElement.lang;
  const grid = document.querySelector('#projects .project-grid');
  for (const item of installations) {
    const {city,work} = item[lang];
    const card = document.createElement('article');
    const img = new Image();
    img.loading = 'lazy';
    img.alt = item.model + ' · ' + city;
    img.src = '/assets/projects/' + item.file;
    const heading = document.createElement('h3');
    heading.textContent = img.alt;
    const description = document.createElement('p');
    description.textContent = work;
    card.append(img,heading,description);
    grid.append(card);
  }
})();
