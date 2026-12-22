const slider = document.querySelector('.reveal input');
function comparePhotos() {
  slider.parentElement.style.setProperty('--cut', slider.value + '%');
}
slider.addEventListener('input', comparePhotos);
comparePhotos();
