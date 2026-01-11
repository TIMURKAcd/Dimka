# EASY MONEY - Казино Платформа

## 🚀 Проект успешно запущен!

### ✅ Статус сервисов:
- **Backend (FastAPI)**: Запущен на порту 8001
- **Frontend (React)**: Запущен на порту 3000
- **MongoDB**: Запущен на порту 27017
- **Nginx**: Запущен

### 🎮 Доступные игры:
1. **Mines** - Игра в сапёра с минами
2. **Dice** - Кости с настройкой шансов
3. **Bubbles** - Пузыри с растущим множителем
4. **Wheel** - Колесо фортуны
5. **Crash** - Краш-игра с множителем
6. **X100** - Колесо с множителями до x100
7. **Keno** - Лотерея Кено

### 🔧 Управление сервисами:

```bash
# Проверить статус всех сервисов
sudo supervisorctl status

# Перезапустить backend
sudo supervisorctl restart backend

# Перезапустить frontend
sudo supervisorctl restart frontend

# Перезапустить все сервисы
sudo supervisorctl restart all

# Проверить логи backend
tail -f /var/log/supervisor/backend.err.log

# Проверить логи frontend
tail -f /var/log/supervisor/frontend.out.log
```

### 📋 Конфигурация:

**Backend (.env)**:
- `MONGO_URL`: mongodb://localhost:27017
- `DB_NAME`: easymoney
- `SECRET_KEY`: easymoney_secret_key_2025_secure_random_string_12345
- `ADMIN_PASSWORD`: admin123

**Frontend (.env)**:
- `REACT_APP_BACKEND_URL`: https://project-ignition-2.preview.emergentagent.com

### 🔑 Основные функции:
- ✅ Авторизация через Telegram
- ✅ Демо-режим (баланс 1000₽)
- ✅ Реферальная система (4 уровня: 10%-40%)
- ✅ Кэшбэк система (6 уровней: 5%-30%)
- ✅ Ежедневные бонусы (7 дней)
- ✅ Система достижений
- ✅ Ежедневные задания
- ✅ Поддержка (чат)
- ✅ Админ-панель

### 🛠️ API Endpoints:

#### Авторизация:
- `POST /api/auth/telegram` - Авторизация через Telegram
- `POST /api/auth/demo` - Демо-авторизация
- `GET /api/auth/me` - Получить данные пользователя

#### Игры:
- `POST /api/games/mines/play` - Начать игру Mines
- `POST /api/games/dice/play` - Играть в Dice
- `POST /api/games/bubbles/play` - Играть в Bubbles
- `POST /api/games/wheel/play` - Играть в Wheel
- `POST /api/games/crash/bet` - Сделать ставку в Crash
- `POST /api/games/x100/play` - Играть в X100
- `POST /api/games/keno/play` - Играть в Keno

#### Бонусы:
- `GET /api/bonus/raceback` - Получить кэшбэк
- `POST /api/bonus/raceback/claim` - Забрать кэшбэк
- `GET /api/bonus/daily` - Статус ежедневного бонуса
- `POST /api/bonus/daily/claim` - Получить ежедневный бонус

#### Реферальная система:
- `GET /api/ref/stats` - Статистика рефералов
- `POST /api/ref/withdraw` - Вывести реферальный доход

### 📊 Тестирование API:

```bash
# Проверить онлайн
curl http://localhost:8001/api/online

# Создать демо пользователя
curl -X POST http://localhost:8001/api/auth/demo \
  -H "Content-Type: application/json"

# Получить историю краш игры
curl http://localhost:8001/api/games/crash/history
```

### 🎯 Особенности проекта:
- **RTP система**: Настраиваемый возврат игрокам (97% по умолчанию)
- **Банковая система**: Контроль выплат через игровой банк
- **Дрейн система**: Контроль больших выигрышей
- **YouTube режим**: Специальный режим для стримеров
- **Rate Limiting**: Защита от спама (100 req/min по умолчанию)

### 🔒 Безопасность:
- JWT токены (30 дней)
- Rate limiting на всех эндпоинтах
- Защита от CORS атак
- Валидация всех входных данных
- Hashed паролей (bcrypt)

---

**Проект полностью запущен и готов к использованию! 🎉**
