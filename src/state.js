const STORAGE_KEY = 'trello-board-state';

// Структура колонок по умолчанию
const defaultState = {
  columns: [
    { id: 0, title: 'To Do', cards: [] },
    { id: 1, title: 'In Progress', cards: [] },
    { id: 2, title: 'Done', cards: [] }
  ]
};

// Загрузить состояние из LocalStorage
export function loadState() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      return JSON.parse(savedState);
    }
  } catch (error) {
    console.error('Ошибка загрузки состояния из LocalStorage:', error);
  }
  return defaultState;
}

// Сохранить состояние в LocalStorage
export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Ошибка сохранения состояния в LocalStorage:', error);
  }
}

// Добавить новую карточку в колонку
export function addCard(columnId, text) {
  const state = loadState();
  const column = state.columns.find(col => col.id === columnId);
  if (column) {
    const newCard = {
      id: Date.now().toString(),
      text: text
    };
    column.cards.push(newCard);
    saveState(state);
    return newCard;
  }
  return null;
}

// Удалить карточку из колонки
export function deleteCard(columnId, cardId) {
  const state = loadState();
  const column = state.columns.find(col => col.id === columnId);
  if (column) {
    const cardIndex = column.cards.findIndex(card => card.id === cardId);
    if (cardIndex !== -1) {
      column.cards.splice(cardIndex, 1);
      saveState(state);
      return true;
    }
  }
  return false;
}

// Переместить карточку внутри или между колонками
export function moveCard(sourceColumnId, targetColumnId, sourceIndex, targetIndex) {
  const state = loadState();
  const sourceColumn = state.columns.find(col => col.id === sourceColumnId);
  const targetColumn = state.columns.find(col => col.id === targetColumnId);
  
  if (sourceColumn && targetColumn) {
    // Удалить карточку из источника
    const [card] = sourceColumn.cards.splice(sourceIndex, 1);
    
    // Вставить карточку в целевую позицию
    targetColumn.cards.splice(targetIndex, 0, card);
    
    saveState(state);
    return true;
  }
  return false;
}

// Получить текущее состояние
export function getState() {
  return loadState();
}

