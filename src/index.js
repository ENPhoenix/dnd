import './index.css';
import { loadState, saveState, addCard, deleteCard, moveCard, getState } from './state.js';

// DOM Elements
const columns = document.querySelectorAll('.column');
const cardLists = document.querySelectorAll('.card-list');

// Глобальные переменные для drag and drop
let draggedCard = null;
let sourceColumn = null;
let sourceIndex = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

// Инициализация доски
function initBoard() {
  // Восстановить видимость кнопок добавления карточек
  document.querySelectorAll('.add-card-btn').forEach(btn => {
    btn.style.display = 'block';
  });
  
  const state = getState();
  state.columns.forEach(column => {
    const cardList = document.querySelector(`[data-column-id="${column.id}"]`);
    if (cardList) {
      cardList.innerHTML = '';
      column.cards.forEach(cardData => {
        const cardElement = createCardElement(cardData, column.id);
        cardList.append(cardElement);
      });
    }
  });
  
  setupEventListeners();
}

// Создать элемент карточки
function createCardElement(cardData, columnId) {
  const card = document.createElement('div');
  card.className = 'card';
  card.draggable = true;
  card.dataset.cardId = cardData.id;
  card.dataset.columnId = columnId;
  card.textContent = cardData.text;
  
  // Создать кнопку удаления
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.innerHTML = '&#10005;';
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handleDeleteCard(cardData.id, columnId);
  });
  
  card.append(deleteBtn);
  
  // События drag
  card.addEventListener('dragstart', handleDragStart);
  card.addEventListener('dragend', handleDragEnd);
  
  return card;
}

// Настроить обработчики событий
function setupEventListeners() {
  // Кнопки добавления карточек
  document.querySelectorAll('.add-card-btn').forEach(btn => {
    btn.addEventListener('click', handleAddCardClick);
  });
  
  // Drag and drop на списках карточек
  cardLists.forEach(cardList => {
    cardList.addEventListener('dragover', handleDragOver);
    cardList.addEventListener('dragenter', handleDragEnter);
    cardList.addEventListener('dragleave', handleDragLeave);
    cardList.addEventListener('drop', handleDrop);
  });
}

// Обработчик клика на кнопку добавления карточки
function handleAddCardClick(e) {
  const column = e.target.closest('.column');
  const columnId = parseInt(column.dataset.column);
  const cardList = column.querySelector('.card-list');
  
  // Скрыть кнопку добавления карточки
  e.target.style.display = 'none';
  
  // Создать обёртку для ввода
  const inputWrapper = document.createElement('div');
  inputWrapper.className = 'card-input-wrapper active';
  
  const textarea = document.createElement('textarea');
  textarea.className = 'card-input';
  textarea.placeholder = 'Enter a title for this card...';
  textarea.rows = 3;
  
  const actions = document.createElement('div');
  actions.className = 'card-input-actions';
  
  const saveBtn = document.createElement('button');
  saveBtn.className = 'save-btn';
  saveBtn.textContent = 'Add card';
  
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'cancel-btn';
  cancelBtn.innerHTML = '&#10005;';
  
  actions.append(saveBtn, cancelBtn);
  
  inputWrapper.append(textarea, actions);

  cardList.append(inputWrapper);
  
  // Фокус на текстовое поле
  textarea.focus();
  
  // Обработчик кнопки сохранения
  saveBtn.addEventListener('click', () => {
    const text = textarea.value.trim();
    if (text) {
      addCard(columnId, text);
      initBoard();
    } else {
      // Если пусто, просто отменить
      cancelAddCard(e.target, inputWrapper);
    }
  });
  
  // Обработчик кнопки отмены
  cancelBtn.addEventListener('click', () => {
    cancelAddCard(e.target, inputWrapper);
  });
  
  // Обработать Enter (сохранить) и Escape (отмена)
  textarea.addEventListener('keydown', (keyEvent) => {
    if (keyEvent.key === 'Enter' && !keyEvent.shiftKey) {
      keyEvent.preventDefault();
      saveBtn.click();
    } else if (keyEvent.key === 'Escape') {
      cancelBtn.click();
    }
  });
}

// Отмена добавления карточки
function cancelAddCard(addBtn, inputWrapper) {
  if (inputWrapper && inputWrapper.parentNode) {
    inputWrapper.parentNode.removeChild(inputWrapper);
  }
  addBtn.style.display = 'block';
}

// Обработчик удаления карточки
function handleDeleteCard(cardId, columnId) {
  deleteCard(columnId, cardId);
  initBoard();
}

// Обработчики Drag and Drop
function handleDragStart(e) {
  draggedCard = e.target;
  sourceColumn = parseInt(e.target.dataset.columnId);
  
  // Получить все карточки в колонке для нахождения индекса
  const sourceCardList = e.target.parentElement;
  const cards = Array.from(sourceCardList.querySelectorAll('.card'));
  sourceIndex = cards.indexOf(e.target);
  
  // Установить эффект drag
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', e.target.dataset.cardId);
  
  // Добавить класс dragging для визуальной обратной связи
  e.target.classList.add('dragging');
}

function handleDragEnd(e) {
  e.target.classList.remove('dragging');
  draggedCard = null;
  sourceColumn = null;
  sourceIndex = null;
  
  // Сбросить курсор
  document.body.style.cursor = '';
  
  // Удалить все индикаторы места вставки
  document.querySelectorAll('.drop-indicator').forEach(indicator => {
    indicator.remove();
  });
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
  e.preventDefault();
  const cardList = e.currentTarget;
  
  // Получить элемент карточки, над которым наводим
  const targetCard = e.target.closest('.card');
  
  // Удалить существующие индикаторы места вставки
  cardList.querySelectorAll('.drop-indicator').forEach(indicator => {
    indicator.remove();
  });
  
  if (targetCard && targetCard !== draggedCard) {
    const rect = targetCard.getBoundingClientRect();
    const cardListRect = cardList.getBoundingClientRect();
    
    // Определить, вставлять до или после целевой карточки
    const midPoint = rect.top + rect.height / 2;
    const isBefore = e.clientY < midPoint;
    
    const indicator = document.createElement('div');
    indicator.className = 'drop-indicator active';
    
    if (isBefore) {
      cardList.insertBefore(indicator, targetCard);
    } else {
      cardList.insertBefore(indicator, targetCard.nextSibling);
    }
  } else if (!targetCard) {
    // Вставка на пустое место - добавить индикатор в конец
    const indicator = document.createElement('div');
    indicator.className = 'drop-indicator active';
    cardList.append(indicator);
  }
}

function handleDragLeave(e) {
  // Удалить индикатор только если действительно покидаем список карточек
  const cardList = e.currentTarget;
  const relatedTarget = e.relatedTarget;
  
  if (!relatedTarget || !cardList.contains(relatedTarget)) {
    cardList.querySelectorAll('.drop-indicator').forEach(indicator => {
      indicator.remove();
    });
  }
}

function handleDrop(e) {
  e.preventDefault();
  
  const cardList = e.currentTarget;
  const targetColumnId = parseInt(cardList.dataset.columnId);
  const indicator = cardList.querySelector('.drop-indicator');
  
  if (indicator && draggedCard) {
    // Найти целевой индекс ДО удаления индикатора
    const cards = Array.from(cardList.querySelectorAll('.card'));
    const targetIndex = cards.indexOf(indicator);
    
    // Очистить индикаторы
    document.querySelectorAll('.drop-indicator').forEach(ind => {
      ind.remove();
    });
    
    let finalTargetIndex;
    if (targetIndex === -1) {
      // Вставка в конец
      finalTargetIndex = cardList.querySelectorAll('.card').length;
    } else {
      finalTargetIndex = targetIndex;
    }
    
    // Скорректировать целевой индекс если мы в той же колонке и перемещаем вниз
    if (sourceColumn === targetColumnId && sourceIndex < finalTargetIndex) {
      finalTargetIndex = Math.max(0, finalTargetIndex - 1);
    }
    
    // Переместить карточку
    moveCard(sourceColumn, targetColumnId, sourceIndex, finalTargetIndex);
    
    // Перерисовать доску
    initBoard();
  } else {
    // Очистить индикаторы если нет допустимого места для вставки
    document.querySelectorAll('.drop-indicator').forEach(ind => {
      ind.remove();
    });
  }
}

// Инициализация при загрузке DOM
document.addEventListener('DOMContentLoaded', initBoard);

