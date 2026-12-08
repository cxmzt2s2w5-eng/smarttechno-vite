import './style.css';

const titleInput = document.getElementById('artifact-title');
const categoryInput = document.getElementById('artifact-category');
const imageInput = document.getElementById('artifact-image');
const addBtn = document.getElementById('add-btn');
const gallery = document.getElementById('gallery');
const searchInput = document.getElementById('search');
const tabs = document.getElementById('tabs');
const allTab = document.getElementById('all-tab');
const counter = document.getElementById('counter');
const banner = document.getElementById('banner');
const modal = document.getElementById('modal');

const startItems = [
    { title: 'iPhone 15', category: 'Смартфоны', image: 'images/iphone.webp', description: 'Смартфон Apple, 128 ГБ, розовый цвет.' },
    { title: 'MacBook Air M4', category: 'Ноутбуки', image: 'images/macbook.webp', description: 'Ноутбук Apple с экраном 13 дюймов и чипом M4.' },
    { title: 'AirPods', category: 'Наушники', image: 'images/airpods.webp', description: 'Беспроводные наушники Apple в розовом цвете.' }
];

const categoryList = [];
let currentCategory = 'Все';
let favTab = null;

function updateCounter() {
    counter.textContent = gallery.children.length;
}

function showBanner(text) {
    banner.textContent = text;
    banner.classList.remove('hidden');
    setTimeout(() => {
        banner.classList.add('hidden');
    }, 3000);
}

// показывает карточки, которые подходят и под вкладку, и под поиск
function applyFilters() {
    const value = searchInput.value.toLowerCase();
    for (const card of gallery.children) {
        const text = (card.dataset.title + ' ' + card.dataset.category).toLowerCase();
        const matchSearch = text.includes(value);
        let matchCategory;
        if (currentCategory === 'Все') {
            matchCategory = true;
        } else if (currentCategory === 'Избранное') {
            matchCategory = card.classList.contains('favorite');
        } else {
            matchCategory = card.dataset.category === currentCategory;
        }
        if (matchSearch && matchCategory) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    }
}

function setActiveTab(button) {
    for (const tab of tabs.children) {
        tab.classList.remove('active');
    }
    button.classList.add('active');
}

// вкладка создаётся только если такой категории ещё нет
function addTab(category) {
    if (!categoryList.includes(category)) {
        categoryList.push(category);
        const tab = document.createElement('button');
        tab.textContent = category;
        tab.classList.add('tab');
        tab.addEventListener('click', () => {
            currentCategory = category;
            setActiveTab(tab);
            applyFilters();
        });
        tabs.append(tab);
    }
}

function showAll() {
    currentCategory = 'Все';
    setActiveTab(allTab);
    applyFilters();
}

// если в категории не осталось карточек, её вкладка удаляется
function removeEmptyTab(category) {
    for (const card of gallery.children) {
        if (card.dataset.category === category) {
            return;
        }
    }
    for (const tab of tabs.children) {
        if (tab.textContent === category) {
            tab.remove();
        }
    }
    categoryList.splice(categoryList.indexOf(category), 1);
    if (currentCategory === category) {
        showAll();
    }
}

// вкладка "Избранное" есть, только пока есть хотя бы одна избранная карточка
function updateFavTab() {
    const hasFavorite = gallery.querySelectorAll('.favorite').length > 0;
    if (hasFavorite && !favTab) {
        favTab = document.createElement('button');
        favTab.textContent = 'Избранное';
        favTab.classList.add('tab');
        favTab.addEventListener('click', () => {
            currentCategory = 'Избранное';
            setActiveTab(favTab);
            applyFilters();
        });
        allTab.after(favTab);
    }
    if (!hasFavorite && favTab) {
        favTab.remove();
        favTab = null;
        if (currentCategory === 'Избранное') {
            showAll();
        }
    }
}

function openModal(title, category, image, description) {
    document.getElementById('modal-img').setAttribute('src', image);
    document.getElementById('modal-img').setAttribute('alt', title);
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-category').textContent = 'Категория: ' + category;
    document.getElementById('modal-desc').textContent = description;
    modal.classList.remove('hidden');
}

function createCard(title, category, image, description) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.title = title;
    card.dataset.category = category;

    const img = document.createElement('img');
    img.setAttribute('src', image);
    img.setAttribute('alt', title);
    // картинка загружается, только когда до неё докрутили страницу
    img.setAttribute('loading', 'lazy');

    const name = document.createElement('h2');
    name.textContent = title;

    const cat = document.createElement('p');
    cat.textContent = category;
    cat.classList.add('category');

    const favBtn = document.createElement('button');
    favBtn.textContent = 'В избранное';
    favBtn.classList.add('fav-btn');

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Удалить';
    deleteBtn.classList.add('delete-btn');

    favBtn.addEventListener('click', () => {
        if (card.classList.contains('favorite')) {
            card.classList.remove('favorite');
            favBtn.textContent = 'В избранное';
        } else {
            card.classList.add('favorite');
            favBtn.textContent = 'В избранном';
        }
        updateFavTab();
        applyFilters();
    });

    deleteBtn.addEventListener('click', () => {
        card.remove();
        updateCounter();
        removeEmptyTab(category);
        updateFavTab();
    });

    card.addEventListener('mouseover', () => {
        card.classList.add('highlight');
    });
    card.addEventListener('mouseout', () => {
        card.classList.remove('highlight');
    });

    // по клику на саму карточку открываем окно, а клики по кнопкам пропускаем
    card.addEventListener('click', (event) => {
        if (event.target.tagName === 'BUTTON') {
            return;
        }
        openModal(title, category, image, description);
    });

    card.append(img, name, cat, favBtn, deleteBtn);
    gallery.append(card);
    addTab(category);
    updateCounter();
}

addBtn.addEventListener('click', () => {
    const title = titleInput.value.trim();
    const category = categoryInput.value.trim();
    const image = imageInput.value.trim();

    if (!title || !category || !image) {
        showBanner('Заполните все поля, чтобы добавить карточку!');
        return;
    }

    createCard(title, category, image, 'Подробного описания пока нет.');
    titleInput.value = '';
    categoryInput.value = '';
    imageInput.value = '';
    applyFilters();
});

searchInput.addEventListener('input', applyFilters);

allTab.addEventListener('click', showAll);

document.getElementById('theme-btn').addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
});

// окно закрывается кнопкой, кликом по фону или клавишей Escape
document.getElementById('modal-close').addEventListener('click', () => {
    modal.classList.add('hidden');
});
modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.classList.add('hidden');
    }
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        modal.classList.add('hidden');
    }
});

for (const item of startItems) {
    createCard(item.title, item.category, item.image, item.description);
}
