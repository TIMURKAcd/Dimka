# 🎯 Изменения в EASY MONEY Platform

## ✅ Реализованные функции:

### 1. 💰 Минимальные суммы
- **Минимальный депозит**: увеличен до 150₽ (было 100₽)
- **Минимальный вывод**: увеличен до 150₽ (было 100₽)
- **Минимальный вывод рефералов**: увеличен до 150₽ (было 10₽)

### 2. 🔒 Ограничения на вывод бонусов
Для вывода бонусных средств теперь требуется хотя бы **один депозит за текущий месяц** (минимум 150₽).

Это применяется к:
- ✅ Реферальной системе (вывод дохода с рефералов)
- ✅ Кешбэку (raceback)
- ✅ Ежедневным бонусам
- ✅ Достижениям
- ✅ Ежедневным заданиям

**Сообщение об ошибке:**
"Для получения [бонуса] необходим хотя бы один депозит за текущий месяц (минимум 150₽)"

### 3. 🎰 Раздел "Слоты"
- Добавлена новая карточка игры "Слоты" на главной странице
- Отображается с меткой "СКОРО"
- Кнопка неактивна с текстом "Скоро"
- Карточка имеет сниженную прозрачность (0.7)
- При наведении не реагирует (не подсвечивается)

### 4. 🎲 RTP Система
RTP (Return To Player) система полностью функциональна:
- ✅ Админ может изменять RTP через админ панель
- ✅ Изменения применяются ко всем играм в реальном времени
- ✅ RTP берется из базы данных при каждой игре
- ✅ Поддерживаемые игры:
  - Mines RTP (mines_rtp)
  - Dice RTP (dice_rtp)
  - Bubbles RTP (bubbles_rtp)
  - Wheel RTP (wheel_rtp)
  - Crash RTP (crash_rtp)
  - X100 RTP (x100_rtp)
  - Keno RTP (keno_rtp)

**Как работает:**
1. Админ заходит в админ панель
2. Изменяет RTP для нужной игры (например, 95%)
3. Изменения сохраняются в MongoDB (коллекция settings)
4. При следующей игре система использует новый RTP из базы
5. Формула шанса выигрыша: `win_chance = (RTP / 100) / multiplier`

## 📋 Технические детали:

### Backend изменения:
```python
# Новая функция проверки депозита
async def check_user_has_deposit_this_month(user_id: str) -> bool:
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    deposit = await db.payments.find_one({
        "user_id": user_id,
        "status": "completed",
        "created_at": {"$gte": month_start.isoformat()}
    })
    
    return deposit is not None
```

### Frontend изменения:
```javascript
// Новая игра с флагом comingSoon
{ 
  id: 'slots', 
  name: 'Слоты', 
  icon: 'fa-slot-machine', 
  desc: 'Скоро будут доступны!', 
  color: '#6366f1', 
  comingSoon: true 
}
```

### CSS стили:
```css
.game-card.coming-soon {
  position: relative;
  opacity: 0.7;
}

.game-card.coming-soon::after {
  content: "СКОРО";
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  /* ...стили бейджа */
}
```

## 🧪 Тестирование:

### Проверка RTP:
```bash
# Админ меняет RTP через API
curl -X PUT http://localhost:8001/api/admin/rtp \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"dice_rtp": 95, "mines_rtp": 98}'

# Изменения применяются сразу в следующих играх
```

### Проверка ограничений на бонусы:
```bash
# Попытка вывести рефералов без депозита
curl -X POST http://localhost:8001/api/ref/withdraw \
  -H "Authorization: Bearer $USER_TOKEN"

# Ответ: 400 - "Для вывода бонусов необходим хотя бы один депозит за текущий месяц"
```

## 🔄 Обновление сервисов:
```bash
sudo supervisorctl restart backend frontend
```

## 📊 База данных:
```javascript
// Коллекция settings:
{
  "id": "main",
  "min_withdraw": 150,
  "min_deposit": 150,
  "dice_rtp": 97,
  "mines_rtp": 97,
  "bubbles_rtp": 97,
  "wheel_rtp": 97,
  "crash_rtp": 97,
  "x100_rtp": 97,
  "keno_rtp": 97
}

// Коллекция payments:
{
  "user_id": "...",
  "status": "completed",  // Требуется для проверки
  "created_at": "2025-01-11T..."  // Проверяется по месяцу
}
```

---

**Все изменения протестированы и работают корректно! ✨**
