let cropper = null;
let currentAvatar = "";

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function toggleTheme() {
  const html = document.documentElement;
  const nextTheme =
    html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", nextTheme);
  localStorage.setItem("theme", nextTheme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.textContent = nextTheme === "dark" ? "🌙" : "☀️";
  });
}

function handleLogin(event) {
  event.preventDefault();
  enterApp();
  showToast("تم تسجيل الدخول بنجاح");
}

function loginWithGoogle() {
  enterApp();
  showToast("تم تسجيل الدخول بحساب جوجل");
}

function enterApp() {
  document.getElementById("login-page").classList.remove("active-page");
  document.getElementById("main-app").classList.add("active-page");
  loadProfile();
}

function logout() {
  document.getElementById("main-app").classList.remove("active-page");
  document.getElementById("login-page").classList.add("active-page");
}

function switchSection(sectionId, btn) {
  document.querySelectorAll(".app-section").forEach((sec) => {
    sec.classList.remove("active-section");
  });
  document.getElementById(sectionId).classList.add("active-section");

  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.remove("active");
    if (b.dataset.target === sectionId) {
      b.classList.add("active");
    }
  });
  if (btn) {
    btn.classList.add("active");
  }
}

function toggleDetails(id) {
  document.getElementById(id).classList.toggle("open");
}

function buyItem(itemName) {
  showToast(`تم الإرسال لخدمة العملاء (${itemName})`);
}

document.getElementById("image-upload").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const cropImg = document.getElementById("crop-image");
    cropImg.src = e.target.result;
    document.getElementById("crop-modal").classList.add("open");

    if (cropper) {
      cropper.destroy();
    }
    cropper = new Cropper(cropImg, {
      aspectRatio: 1,
      viewMode: 1,
      autoCropArea: 0.9,
    });
  };
  reader.readAsDataURL(file);
});

function rotateCrop(deg) {
  if (cropper) cropper.rotate(deg);
}

function zoomCrop(ratio) {
  if (cropper) cropper.zoom(ratio);
}

function applyCrop() {
  if (!cropper) return;
  const canvas = cropper.getCroppedCanvas({ width: 300, height: 300 });
  currentAvatar = canvas.toDataURL("image/png");
  document.getElementById("profile-preview").src = currentAvatar;
  closeCropModal();
  showToast("تم قص الصورة بنجاح");
}

function closeCropModal() {
  document.getElementById("crop-modal").classList.remove("open");
  if (cropper) {
    cropper.destroy();
    cropper = null;
  }
}

function detectLocation() {
  if (!navigator.geolocation) {
    showToast("المتصفح لا يدعم تحديد الموقع");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
      document.getElementById("profile-location").value = coords;
      showToast("تم تحديد الموقع");
    },
    () => {
      showToast("تعذر الحصول على الموقع");
    },
  );
}

function saveProfile(event) {
  event.preventDefault();
  const name = document.getElementById("profile-name").value.trim() || "حسابي";
  const location = document.getElementById("profile-location").value.trim();

  const data = { name, location, avatar: currentAvatar };
  localStorage.setItem("restaurantProfile", JSON.stringify(data));
  applyProfileToUI(data);
  showToast("تم حفظ البيانات بنجاح");
}

function loadProfile() {
  const saved = localStorage.getItem("restaurantProfile");
  if (!saved) return;
  const data = JSON.parse(saved);
  applyProfileToUI(data);
}

function applyProfileToUI(data) {
  document.getElementById("profile-name").value = data.name || "";
  document.getElementById("profile-location").value = data.location || "";
  document.getElementById("header-name").textContent = data.name || "حسابي";

  if (data.avatar) {
    currentAvatar = data.avatar;
    document.getElementById("profile-preview").src = data.avatar;
    document.getElementById("header-avatar").src = data.avatar;
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
    document.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.textContent = savedTheme === "dark" ? "🌙" : "☀️";
    });
  }
});
