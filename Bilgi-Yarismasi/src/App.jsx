import { useState } from 'react';
import axios from 'axios';
import './App.css';

// Bileşenleri İçe Aktar
import LoginRegister from './LoginRegister';
import Game from './Game';
import Scoreboard from './Scoreboard';

function App() {
  const [screen, setScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [questionCount, setQuestionCount] = useState(10);

  // MODAL STATE'LERİ
  const [showRules, setShowRules] = useState(false); // Nasıl Oynanır
  const [showDeleteModal, setShowDeleteModal] = useState(false); // YENİ: Hesap Silme Onayı

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setScreen('menu'); 
  };

  const startGame = (count) => {
    setQuestionCount(count);
    setScreen('game');
  };

  const handleLogout = () => {
    setUser(null);
    setScreen('login');
  };

  // --- HESAP SİLME İŞLEMİ (GÜNCELLENDİ) ---
  // Artık direkt silmiyor, sadece modalı açıyor
  const requestDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  // Modalda "EVET"e basılınca çalışacak asıl fonksiyon
  const confirmDeleteAccount = async () => {
    const userId = user?.kullanici_id || user?.KullaniciId || user?.id;

    if (!userId) {
        alert("Kullanıcı ID bulunamadı."); // Burası çok nadir hata, alert kalabilir veya modal yapılabilir
        return;
    }

    try {
      await axios.delete(`https://localhost:7123/api/quiz/kullanici-sil/${userId}`);
      
      // Modalı kapat ve çıkış yap
      setShowDeleteModal(false);
      handleLogout(); 
      
    } catch (error) {
      console.error(error);
      alert("Hata: " + (error.response?.data?.error || error.message));
    }
  };


  return (
    <div className="app-container">
      
      {/* 1. GİRİŞ EKRANI */}
      {screen === 'login' && (
        <LoginRegister onLoginSuccess={handleLoginSuccess} />
      )}

      {/* 2. MENÜ EKRANI */}
      {screen === 'menu' && (
        <div className="menu-screen">
          <div className="menu-box">
            
            <h1 className="menu-title">HOŞGELDİN, {user?.adi ? user.adi.toUpperCase() : "MİSAFİR"}!</h1>
            <p className="sub-title">Kendini denemeye hazır mısın? Zorluk seviyeni seç.</p>
            
            <div className="game-modes">
              <button onClick={() => startGame(10)} className="mode-card easy">
                <span>🚀</span>
                <h3>Hızlı Oyun</h3>
                <small>10 Soru</small>
              </button>

              <button onClick={() => startGame(15)} className="mode-card medium">
                <span>🎯</span>
                <h3>İdeal Mod</h3>
                <small>15 Soru</small>
              </button>

              <button onClick={() => startGame(20)} className="mode-card hard">
                <span>🔥</span>
                <h3>Maraton</h3>
                <small>20 Soru</small>
              </button>
            </div>

            <div style={{width:'100%', height:'1px', background:'rgba(255,255,255,0.1)', margin:'30px 0'}}></div>

            <div className="menu-actions">
              <button onClick={() => setScreen('score')} className="action-btn score-btn">
                🏆 Liderlik Tablosu
              </button>
              
              <button onClick={() => setShowRules(true)} className="action-btn info-btn">
                📜 Nasıl Oynanır?
              </button>

              <button onClick={handleLogout} className="action-btn logout-btn">
                🚪 Çıkış Yap
              </button>

              {/* BUTON ARTIK MODALI AÇIYOR */}
              <button onClick={requestDeleteAccount} className="action-btn delete-btn">
                🗑️ Hesabı Sil
              </button>
            </div>

          </div>{/* --- MODAL: NASIL OYNANIR --- */}
{showRules && (
  <div className="modal-overlay" onClick={() => setShowRules(false)}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <h2 className="modal-header">📜 Nasıl Oynanır?</h2>
      
      <ul className="rules-list">
        <li>🔹 <strong>Süre:</strong> Her oyun için 1 dakika süren var.</li>
        
        {/* RENKLENDİRME BURADA YAPILIYOR */}
        <li>
            🔹 <strong>Puanlama:</strong>{' '}
            <span style={{color: '#2ecc71', fontWeight:'bold'}}>Kolay (10)</span>,{' '}
            <span style={{color: '#e67e22', fontWeight:'bold'}}>Orta (15)</span>,{' '}
            <span style={{color: '#e74c3c', fontWeight:'bold'}}>Zor (20)</span>
        </li>
        
        <li>🔹 <strong>Bonus:</strong> Kalan sürenin 2 katı puan alırsın.</li>
        <li>🔹 <strong>Gary:</strong> Maskotumuz sana eşlik edecek!</li>
      </ul>

      <button onClick={() => setShowRules(false)} className="close-modal-btn">
        Anlaşıldı!
      </button>
    </div>
  </div>
)}
          {/* --- MODAL: HESAP SİLME ONAYI (YENİ) --- */}
          {showDeleteModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h2 className="modal-header" style={{color:'#e74c3c'}}>⚠️ DİKKAT!</h2>
                <p style={{fontSize:'1.2rem', marginBottom:'30px'}}>
                  Hesabını ve kazandığın tüm skorları <strong>kalıcı olarak</strong> silmek üzeresin.
                  <br/><br/>
                  Bu işlem geri alınamaz. Emin misin?
                </p>
                
                <div className="modal-actions">
                  {/* EVET BUTONU (KIRMIZI OLMALI - TEHLİKELİ İŞLEM) */}
                  <button 
                    onClick={confirmDeleteAccount} 
                    className="confirm-no-btn" 
                    style={{background: 'linear-gradient(135deg, #c0392b, #e74c3c)', minWidth:'120px'}}
                  >
                    🗑️ Evet, Sil
                  </button>
                  
                  {/* VAZGEÇ BUTONU (YEŞİL/GRİ OLMALI) */}
                  <button 
                    onClick={() => setShowDeleteModal(false)} 
                    className="confirm-yes-btn"
                    style={{background: '#34495e', minWidth:'120px'}}
                  >
                    ❌ Vazgeç
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* --------------------------------------- */}

        </div>
      )}

      {/* 3. OYUN EKRANI */}
      {screen === 'game' && (
        <Game 
          user={user} 
          questionCount={questionCount} 
          goBack={() => setScreen('menu')} 
        />
      )}

      {/* 4. SKOR TABLOSU */}
      {screen === 'score' && (
        <Scoreboard 
          user={user} 
          goBack={() => setScreen('menu')} 
        />
      )}

    </div>
  );
}

export default App;