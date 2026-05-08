import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';

// --- RESİMLER VE MÜZİKLER ---
import bgMusicFile from './assets/music.mp3'; 
import blipSoundFile from './assets/blip.mp3'; 
import garyClosed from './assets/gary_closed.png';
import garyOpen from './assets/gary_open.png';

function Game({ user, questionCount, goBack }) {
  // --- STATE TANIMLARI ---
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60); 
  const [startTimer, setStartTimer] = useState(3); 
  const [isGameStarted, setIsGameStarted] = useState(false); 

  const [selectedOption, setSelectedOption] = useState(null); 
  const [isAnswerProcessing, setIsAnswerProcessing] = useState(false); 

  const [displayedText, setDisplayedText] = useState(""); 
  const [isMouthOpen, setIsMouthOpen] = useState(false); 

  const [isMuted, setIsMuted] = useState(false); 

  // MODAL STATE'LERİ
  const [showQuitModal, setShowQuitModal] = useState(false); 
  const [showSaveModal, setShowSaveModal] = useState(false);
  
  // HATA MODALI
  const [errorModal, setErrorModal] = useState({ show: false, message: "" });

  const [rankingStats, setRankingStats] = useState({ weekly: 0, general: 0 }); 
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState([]); 
  const [generalLeaderboard, setGeneralLeaderboard] = useState([]); 
  const [leaderboardsLoaded, setLeaderboardsLoaded] = useState(false);

  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  const audioRef = useRef(new Audio(bgMusicFile)); 
  const blipRef = useRef(new Audio(blipSoundFile)); 

  const BASE_URL = "https://localhost:7123/api/quiz"; 

  // 1. MÜZİK
  useEffect(() => {
    const audio = audioRef.current;
    audio.loop = true;   
    audio.volume = 0.2; 

    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.catch(error => console.log("Otomatik oynatma engellendi:", error));
    }

    return () => {
        audio.pause();
        audio.currentTime = 0;
    };
  }, []);

  useEffect(() => {
    audioRef.current.muted = isMuted;
  }, [isMuted]);

  // 2. SORULARI ÇEK
  const fetchQuestions = () => {
    setLoading(true);
    axios.get(`${BASE_URL}/sorular?adet=${questionCount}`)
      .then(res => {
        setQuestions(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Sorular çekilemedi:", err);
        setErrorModal({ show: true, message: "Sorular yüklenirken bir hata oluştu. Lütfen bağlantınızı kontrol edin." });
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchQuestions();
  }, [questionCount]);

  // 3. RESTART
  const restartGame = () => {
    setFinished(false);
    setScore(0);
    setCorrectCount(0);
    setCurrentIndex(0);
    setTimeLeft(60);
    setStartTimer(3);
    setIsGameStarted(false);
    setIsSaved(false);
    setSelectedOption(null);
    setIsAnswerProcessing(false);
    setShowQuitModal(false); 
    setShowSaveModal(false); 
    setErrorModal({ show: false, message: "" }); 
    
    setLeaderboardsLoaded(false); 
    setWeeklyLeaderboard([]);     
    setGeneralLeaderboard([]);    

    fetchQuestions();
  };

  // 4. DAKTİLO
  useEffect(() => {
    if (loading || questions.length === 0) return;

    const fullText = questions[currentIndex].soru_metni;
    setDisplayedText(""); 
    setIsMouthOpen(false); 
    
    let charIndex = 0;
    blipRef.current.volume = 0.3; 

    const typeInterval = setInterval(() => {
        charIndex++;
        setDisplayedText(fullText.slice(0, charIndex));
        
        if (charIndex % 3 === 0) {
            setIsMouthOpen(prev => !prev);
            blipRef.current.currentTime = 0; 
            blipRef.current.play().catch(() => {}); 
        }

        if (charIndex === fullText.length) {
            clearInterval(typeInterval);
            setIsMouthOpen(false); 
        }
    }, 30); 

    return () => {
        clearInterval(typeInterval);
        setIsMouthOpen(false);
    };

  }, [currentIndex, loading, questions]); 

  // 5. GERİ SAYIM
  useEffect(() => {
    if (!loading && !isGameStarted) {
      if (startTimer > 0) {
        const timerId = setTimeout(() => setStartTimer(startTimer - 1), 1000);
        return () => clearTimeout(timerId);
      } else {
        setIsGameStarted(true);
      }
    }
  }, [loading, isGameStarted, startTimer]);

  // 6. SÜRE SAYACI
  useEffect(() => {
    if (loading || finished || !isGameStarted || isAnswerProcessing || showQuitModal || errorModal.show) return;

    const timerId = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timerId);
          setFinished(true); 
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [loading, finished, isGameStarted, isAnswerProcessing, showQuitModal, errorModal.show]);


  const getPoints = (zorluk) => {
    if (zorluk === 'Kolay') return 10;
    if (zorluk === 'Orta') return 15;
    if (zorluk === 'Zor') return 20;
    return 10;
  };

  // --- CEVAP VERME ---
  const handleAnswer = (secenekHarfi) => {
    if (finished || !isGameStarted || isAnswerProcessing || showQuitModal || errorModal.show) return; 

    const currentQuestion = questions[currentIndex];
    setSelectedOption(secenekHarfi);
    setIsAnswerProcessing(true);

    const isCorrect = (secenekHarfi === currentQuestion.dogru_cevap);

    if (isCorrect) {
        setScore(score + getPoints(currentQuestion.zorluk));
        setCorrectCount(correctCount + 1);
    }

    setTimeout(() => {
        if (currentIndex + 1 < questions.length) {
            setCurrentIndex(currentIndex + 1);
            setSelectedOption(null);
            setIsAnswerProcessing(false); 
        } else {
            setFinished(true);
        }
    }, 1500);
  };

  // --- PAS GEÇME FONKSİYONU ---
  const handlePass = () => {
    if (finished || !isGameStarted || isAnswerProcessing || showQuitModal || errorModal.show) return;

    // İşlem yapılıyor gibi gösterip diğer şıkları kitleyelim
    setIsAnswerProcessing(true);

    // Kısa bir bekleme (kullanıcı geçtiğini anlasın)
    setTimeout(() => {
        if (currentIndex + 1 < questions.length) {
            setCurrentIndex(currentIndex + 1);
            setSelectedOption(null);
            setIsAnswerProcessing(false); 
        } else {
            setFinished(true);
        }
    }, 500); 
  };

  const finishGame = async () => {
    const timeBonus = timeLeft * 2;
    const finalTotalScore = score + timeBonus;
    const userId = user.kullanici_id || user.KullaniciId || user.id;

    const scoreData = {
      kullanici_id: userId,
      puan: finalTotalScore,
      dogru_sayisi: correctCount,
      soru_sayisi: questionCount
    };

    try {
      const response = await axios.post(`${BASE_URL}/skor-kaydet`, scoreData);
      
      if(response.data) {
        setRankingStats({
            general: response.data.genelSira || "-", 
            weekly: response.data.haftalikSira || "-"
        });
      }

      setIsSaved(true); 
      setShowSaveModal(true); 

    } catch (err) {
      console.error("Skor hatası", err);
      setErrorModal({ show: true, message: "Skor kaydedilemedi! Sunucuyla bağlantı hatası." });
    }
  };

  // 7. YAN TABLOLAR (TOP 10)
  useEffect(() => {
    if (isSaved && !leaderboardsLoaded) {
      const fetchWeekly = axios.get(`${BASE_URL}/skorlar?tur=haftalik`);
      const fetchGeneral = axios.get(`${BASE_URL}/skorlar?tur=genel`);

      Promise.all([fetchWeekly, fetchGeneral])
        .then(([weeklyRes, generalRes]) => {
          setWeeklyLeaderboard(weeklyRes.data.slice(0, 10)); // İlk 10
          setGeneralLeaderboard(generalRes.data.slice(0, 10)); // İlk 10
          setLeaderboardsLoaded(true); 
        })
        .catch(err => console.error("Liderlik tabloları çekilemedi:", err));
    }
  }, [isSaved, leaderboardsLoaded]);

  // --- SIRALAMA RENKLERİ İÇİN YARDIMCI FONKSİYON ---
  const getRankStyle = (index) => {
    if (index === 0) return { color: '#ffd700', textShadow: '0 0 10px rgba(255, 215, 0, 0.8)', fontSize: '1.2rem' }; // ALTIN
    if (index === 1) return { color: '#c0c0c0', textShadow: '0 0 10px rgba(192, 192, 192, 0.8)', fontSize: '1.1rem' }; // GÜMÜŞ
    if (index === 2) return { color: '#cd7f32', textShadow: '0 0 10px rgba(205, 127, 50, 0.8)', fontSize: '1.1rem' }; // BRONZ
    return {}; // Diğerleri varsayılan
  };


  if (loading) return <div style={{color:'white', textAlign:'center', marginTop:'20%'}}>Sorular Hazırlanıyor...</div>;

  // --- SONUÇ EKRANI ---
  if (finished) {
    const totalScore = score + (timeLeft * 2);
    let resultMessage = "TEBRİKLER!";
    let messageColor = "#2ecc71"; 

    if (timeLeft === 0) {
        resultMessage = "SÜRE DOLDU!";
        messageColor = "#e74c3c"; 
    }

    return (
      <div className="result-container final-layout">
        
        {/* --- HATA MODALI --- */}
        {errorModal.show && (
            <div className="modal-overlay">
                <div className="modal-content">
                    <h2 className="modal-header" style={{color: '#e74c3c'}}>🚫 HATA</h2>
                    <p>{errorModal.message}</p>
                    <div className="modal-actions">
                        <button onClick={() => setErrorModal({show:false, message:""})} className="confirm-yes-btn">Tamam</button>
                    </div>
                </div>
            </div>
        )}

        {/* --- KAYIT BAŞARILI MODALI --- */}
        {showSaveModal && (
            <div className="modal-overlay">
                <div className="modal-content" style={{maxWidth:'700px'}}>
                    <h2 className="modal-header" style={{color: '#2ecc71'}}>✅ SKOR KAYDEDİLDİ</h2>
                    <p style={{fontSize: '1.1rem', marginBottom: '20px'}}>
                        Tebrikler! <strong style={{color:'#f1c40f'}}>{totalScore}</strong> puan hesabına eklendi.
                    </p>

                    <div className="ranking-grid">
                        <div className="rank-card weekly">
                            <div className="rank-title">📅 HAFTALIK</div>
                            <div className="rank-value">#{rankingStats.weekly}</div>
                            <div className="rank-label">Sıralaman</div>
                        </div>
                        <div className="rank-card general">
                            <div className="rank-title">🏆 GENEL</div>
                            <div className="rank-value">#{rankingStats.general}</div>
                            <div className="rank-label">Sıralaman</div>
                        </div>
                    </div>

                    <div className="modal-actions" style={{marginTop:'30px'}}>
                        <button 
                            onClick={() => setShowSaveModal(false)} 
                            className="confirm-yes-btn"
                            style={{minWidth: '200px'}}
                        >
                            Harika!
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* SOL PANEL (HAFTALIK TOP 10) */}
        {leaderboardsLoaded && (
          <div className="side-leaderboard left-panel">
            <h3 className="side-title weekly-title">📅 Haftalık Top 10</h3>
            <div className="leaderboard-list-mini">
              {weeklyLeaderboard.map((player, index) => (
                <div key={index} className={`leaderboard-item-mini ${player.kullaniciId === (user?.kullanici_id || user?.KullaniciId) ? 'highlight' : ''}`}>
                  <span className="rank-mini" style={getRankStyle(index)}>
                    #{index + 1}
                  </span>
                  <span className="name-mini">{player.adSoyad}</span>
                  <span className="score-mini">{player.puan} P</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORTA PANEL (SONUÇ) */}
        <div className="result-box main-result-box">
          <button className="result-mute-btn" onClick={() => setIsMuted(!isMuted)} title={isMuted ? "Müziği Aç" : "Müziği Kapat"}>
            {isMuted ? "🔇" : "🎵"}
          </button>

          <img src={garyOpen} alt="Gary" style={{width:'80px', marginBottom:'10px'}} />
          
          <h2 className="result-title">Oyun Bitti!</h2>
          <div className="result-subtitle" style={{ color: messageColor }}>{resultMessage}</div>

          <div className="total-score-box">
            <span style={{display:'block', fontSize:'0.9rem', color:'#f1c40f', marginBottom:'5px'}}>TOPLAM PUAN</span>
            <span className="score-big">{totalScore}</span>
          </div>

          <div className="result-stats">
            <div className="stat-item">
              <span className="stat-label">Doğru Cevap</span>
              <span className="stat-value" style={{color:'#2ecc71'}}>{correctCount} / {questionCount}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Süre Bonusu</span>
              <span className="stat-value" style={{color:'#3498db'}}>+{timeLeft * 2}</span>
            </div>
          </div>

          <div className="result-actions">
            {!isSaved ? (
              <button onClick={finishGame} className="result-btn save-btn">💾 SKORU KAYDET</button>
            ) : (
              <button disabled className="result-btn save-btn" style={{background: '#7f8c8d', cursor: 'not-allowed', boxShadow:'none'}}>✅ KAYDEDİLDİ</button>
            )}
            <button onClick={restartGame} className="result-btn replay-btn">🔄 TEKRAR OYNA</button>
            <button onClick={goBack} className="result-btn home-btn">🏠 Menüye Dön</button>
          </div>
        </div>

        {/* SAĞ PANEL (GENEL TOP 10) */}
        {leaderboardsLoaded && (
          <div className="side-leaderboard right-panel">
            <h3 className="side-title general-title">🏆 Genel Top 10</h3>
            <div className="leaderboard-list-mini">
              {generalLeaderboard.map((player, index) => (
                <div key={index} className={`leaderboard-item-mini ${player.kullaniciId === (user?.kullanici_id || user?.KullaniciId) ? 'highlight' : ''}`}>
                  <span className="rank-mini" style={getRankStyle(index)}>
                    #{index + 1}
                  </span>
                  <span className="name-mini">{player.adSoyad}</span>
                  <span className="score-mini">{player.puan} P</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- OYUN EKRANI ---
  const currentQ = questions[currentIndex];
  let difficultyColor = '#3498db'; 
  if (currentQ.zorluk === 'Orta') difficultyColor = '#e67e22'; 
  if (currentQ.zorluk === 'Zor') difficultyColor = '#c0392b';

  // --- GARY'NİN RUH HALİNİ BELİRLE (YENİ EKLEME) ---
  let garyAnimClass = "gary-idle"; // Varsayılan: Sakince süzül

  if (isAnswerProcessing) {
      // Kullanıcı bir şıkka bastı, sonuç ne?
      const isCorrect = (selectedOption === currentQ.dogru_cevap);
      
      if (isCorrect) {
          garyAnimClass = "gary-correct"; // Zıpla ve Yeşillen
      } else {
          garyAnimClass = "gary-wrong"; // Titre ve Sol
      }
  } 
  else if (timeLeft <= 10 && !finished) {
      // Cevap verilmedi ama süre bitiyor!
      garyAnimClass = "gary-panic"; // Panik yap ve Kızar
  }
  // ------------------------------------------------

  return (
    <div className="game-screen" style={{position:'relative'}}>
      
      {!isGameStarted && (
        <div className="countdown-overlay">
           <div className="countdown-number" key={startTimer}>
             {startTimer > 0 ? startTimer : "BAŞLA!"}
           </div>
        </div>
      )}

      {/* --- OYUNU BİTİR MODALI --- */}
      {showQuitModal && (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2 className="modal-header">🤔 Emin misin?</h2>
                <p style={{fontSize:'1.2rem', marginBottom:'30px'}}>
                    Oyunu şimdi bitirirsen sonuç ekranına gideceksin.
                    <br/>
                    (Süre duraklatıldı)
                </p>
                <div className="modal-actions">
                    <button onClick={() => { setFinished(true); setShowQuitModal(false); }} className="confirm-yes-btn">✅ Evet, Bitir</button>
                    <button onClick={() => setShowQuitModal(false)} className="confirm-no-btn">❌ Vazgeç</button>
                </div>
            </div>
        </div>
      )}

      {/* --- HATA MODALI --- */}
      {errorModal.show && (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2 className="modal-header" style={{color: '#e74c3c'}}>🚫 HATA</h2>
                <p>{errorModal.message}</p>
                <div className="modal-actions">
                    <button onClick={() => setErrorModal({show:false, message:""})} className="confirm-yes-btn">Tamam</button>
                </div>
            </div>
        </div>
      )}

      <div style={!isGameStarted || showQuitModal || errorModal.show ? {filter: 'blur(10px)', transition: '0.3s'} : {transition: '0.3s'}}>
          
          <div className="info-bar">
            <span>Soru: {currentIndex + 1} / {questionCount}</span>
            <span className="timer-animate" style={{ color: timeLeft <= 10 ? '#e74c3c' : '#2ecc71' }}>
              ⏱️ Süre: {timeLeft}
            </span>
            <span>⭐ Puan: {score}</span>
            
            <div style={{display:'flex', gap:'10px'}}>
              <button onClick={() => setIsMuted(!isMuted)} style={{background:'transparent', border:'none', cursor:'pointer', fontSize:'1.5rem'}} title={isMuted ? "Müziği Aç" : "Müziği Kapat"}>
                  {isMuted ? "🔇" : "🎵"}
              </button>
              
              {/* PAS GEÇ BUTONU */}
              <button onClick={handlePass} className="pass-btn" title="Soruyu Pas Geç" disabled={!isGameStarted || isAnswerProcessing}>
                 ⏩ Pas
              </button>

              <button onClick={() => setShowQuitModal(true)} className="quit-game-btn" title="Oyunu Bitir">
                 🏁 Bitir
              </button>
            </div>
          </div>
          
          <div className="question-box">
            
            {/* GARY KISMI (GÜNCELLENDİ) */}
            <div className="gary-container">
                <img 
                    src={isMouthOpen ? garyOpen : garyClosed} 
                    alt="Gary" 
                    className={`gary-img ${garyAnimClass}`} // Animasyon sınıfı eklendi
                />
            </div>

            <div className="difficulty-tag" style={{ backgroundColor: difficultyColor }}>
              {currentQ.zorluk} ({getPoints(currentQ.zorluk)} P)
            </div>
            <h2 className="question-text">{displayedText}</h2>
          </div>
          
          <div className="options-grid">
            {currentQ.secenekler.map((opt) => {
              let btnClass = "option-btn";
              if (isAnswerProcessing) {
                  if (opt.secenek_harfi === currentQ.dogru_cevap) { btnClass += " correct"; }
                  else if (selectedOption === opt.secenek_harfi && selectedOption !== currentQ.dogru_cevap) { btnClass += " wrong"; }
                  else { btnClass += " dimmed"; }
              }
              return (
                <button key={opt.secenek_id} onClick={() => handleAnswer(opt.secenek_harfi)} className={btnClass} disabled={!isGameStarted || isAnswerProcessing || showQuitModal || errorModal.show}>
                  <span className="option-letter">{opt.secenek_harfi})</span>
                  {opt.secenek_metni}
                </button>
              )
            })}
          </div>
      </div>
    </div>
  );
}

export default Game;