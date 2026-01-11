// НОВЫЙ ПЕРЕРАБОТАННЫЙ КОМПОНЕНТ CRASH GAME

const CrashGame = () => {
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const [bet, setBet] = useState(10);
  const [autoCashout, setAutoCashout] = useState(2.0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [currentMult, setCurrentMult] = useState(1.0);
  const [crashed, setCrashed] = useState(false);
  const [gameActive, setGameActive] = useState(false);
  const [history, setHistory] = useState([]);
  const [serverCrashPoint, setServerCrashPoint] = useState(null);
  const [hasWon, setHasWon] = useState(false);
  
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  // Fetch history
  const fetchHistory = async () => {
    try {
      const res = await api.get('/games/crash/history');
      if (res.data.success && res.data.history) {
        setHistory(res.data.history.slice(0, 20));
      }
    } catch (e) {
      console.error('Failed to load history:', e);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchHistory();
    const interval = setInterval(fetchHistory, 15000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  // Анимация ракеты
  const animateRocket = (crashPoint) => {
    startTimeRef.current = Date.now();
    setCurrentMult(1.0);
    setCrashed(false);
    setGameActive(true);
    
    const animate = () => {
      if (!startTimeRef.current) return;
      
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      // Формула роста: экспоненциальный рост
      const mult = Math.exp(0.18 * elapsed);
      const newMult = parseFloat(mult.toFixed(2));
      
      // Проверяем достигнут ли auto_cashout
      if (result && !hasWon && newMult >= autoCashout && autoCashout <= crashPoint) {
        setHasWon(true);
        setCurrentMult(autoCashout);
        toast.success(`Выигрыш! x${autoCashout} = ${result.win}₽`);
      }
      
      // Проверяем краш
      if (newMult >= crashPoint) {
        setCurrentMult(crashPoint);
        setCrashed(true);
        setGameActive(false);
        startTimeRef.current = null;
        
        // Показываем результат
        if (result) {
          if (result.status === 'lose') {
            toast.error(`Краш на x${crashPoint}! Вы проиграли ${bet}₽`);
          }
        }
        
        // Сохраняем в историю
        api.post('/games/crash/round-complete', { crash_point: crashPoint })
          .catch(e => console.error('Failed to save round:', e));
        
        setTimeout(() => {
          fetchHistory();
          setResult(null);
          setHasWon(false);
        }, 2000);
        
        return;
      }
      
      setCurrentMult(newMult);
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
  };

  // Сделать ставку
  const placeBet = async () => {
    if (loading || gameActive) return;
    if (bet < 1 || bet > user.balance) {
      toast.error('Недостаточно средств');
      return;
    }
    if (autoCashout < 1.01 || autoCashout > 1000) {
      toast.error('Множитель должен быть от 1.01 до 1000');
      return;
    }
    
    setLoading(true);
    setResult(null);
    setHasWon(false);
    
    try {
      const res = await api.post('/games/crash/bet', { 
        bet: parseFloat(bet), 
        auto_cashout: parseFloat(autoCashout) 
      });
      
      if (res.data.success) {
        // Обновляем баланс
        updateBalance(res.data.balance);
        
        // Сохраняем результат
        setResult(res.data);
        setServerCrashPoint(res.data.crash_point);
        
        // Запускаем анимацию ракеты
        animateRocket(res.data.crash_point);
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка при размещении ставки');
    }
    setLoading(false);
  };

  // Cleanup при размонтировании
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      startTimeRef.current = null;
    };
  }, []);

  const getMultColor = () => {
    if (crashed) return '#ef4444';
    if (hasWon) return '#10b981';
    if (currentMult >= autoCashout * 0.9) return '#f59e0b';
    return '#10b981';
  };

  return (
    <div className="page game-page crash-page" data-testid="crash-page">
      <div className="game-container">
        <div className="game-header">
          <h2><i className="fa-solid fa-rocket"></i> Crash</h2>
          <p className="game-desc">Успей забрать до краша!</p>
        </div>

        {/* График/Визуализация */}
        <div className="crash-display">
          <div className={`crash-canvas ${crashed ? 'crashed' : ''} ${gameActive ? 'active' : ''}`}>
            {/* Множитель */}
            <div className="crash-multiplier" style={{ color: getMultColor() }}>
              {crashed ? `CRASHED @ ${serverCrashPoint}x` : `${currentMult.toFixed(2)}x`}
            </div>
            
            {/* Ракета */}
            <div className={`rocket-icon ${gameActive ? 'flying' : ''} ${crashed ? 'exploded' : ''}`}>
              <i className="fa-solid fa-rocket"></i>
            </div>
            
            {/* Индикатор auto-cashout */}
            {gameActive && !crashed && (
              <div className="auto-cashout-indicator" style={{ 
                opacity: currentMult >= autoCashout * 0.8 ? 1 : 0.5 
              }}>
                <i className="fa-solid fa-bullseye"></i> Цель: {autoCashout}x
              </div>
            )}
            
            {/* Статус выигрыша */}
            {hasWon && !crashed && (
              <div className="win-indicator">
                <i className="fa-solid fa-check-circle"></i> Выиграно!
              </div>
            )}
          </div>
        </div>

        {/* Панель управления */}
        <div className="game-controls">
          <div className="controls-row">
            <div className="control-group">
              <label>Ставка (₽)</label>
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 1))}
                disabled={loading || gameActive}
                data-testid="crash-bet-input"
              />
              <div className="quick-bets">
                <button onClick={() => setBet(10)} disabled={loading || gameActive}>10</button>
                <button onClick={() => setBet(100)} disabled={loading || gameActive}>100</button>
                <button onClick={() => setBet(500)} disabled={loading || gameActive}>500</button>
                <button onClick={() => setBet(1000)} disabled={loading || gameActive}>1K</button>
              </div>
            </div>
            
            <div className="control-group">
              <label>Авто-вывод (x)</label>
              <input
                type="number"
                step="0.1"
                value={autoCashout}
                onChange={(e) => setAutoCashout(Math.max(1.01, parseFloat(e.target.value) || 2))}
                disabled={loading || gameActive}
                data-testid="crash-cashout-input"
              />
              <div className="quick-bets">
                <button onClick={() => setAutoCashout(1.5)} disabled={loading || gameActive}>1.5x</button>
                <button onClick={() => setAutoCashout(2)} disabled={loading || gameActive}>2x</button>
                <button onClick={() => setAutoCashout(5)} disabled={loading || gameActive}>5x</button>
                <button onClick={() => setAutoCashout(10)} disabled={loading || gameActive}>10x</button>
              </div>
            </div>
          </div>

          <button 
            className="btn-play crash-bet-btn" 
            onClick={placeBet}
            disabled={loading || gameActive}
            data-testid="crash-bet-button"
          >
            {loading ? 'Ставка...' : gameActive ? 'Игра идёт...' : `Поставить ${bet}₽`}
          </button>
        </div>

        {/* История */}
        <div className="crash-history">
          <h3><i className="fa-solid fa-history"></i> История крашей</h3>
          <div className="history-items">
            {history.map((h, i) => {
              const mult = h.multiplier || h.crash_point || 1.0;
              const colorClass = mult >= 10 ? 'legendary' : mult >= 5 ? 'epic' : mult >= 2 ? 'rare' : 'common';
              return (
                <div key={i} className={`history-item ${colorClass}`} data-testid={`crash-history-${i}`}>
                  {mult.toFixed(2)}x
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
