import React, { useState } from 'react';
import axios from 'axios';
import './LoginRegister.css'; 

// Logoyu import ediyoruz
import logoResmi from './assets/logo.png'; 

function LoginRegister({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true); 
  
  // State'ler
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');

  // YENİ: MODAL STATE (Alert yerine bunu kullanacağız)
  const [modal, setModal] = useState({ 
    show: false, 
    type: 'success', // 'success' veya 'error'
    title: '', 
    message: '' 
  });

  // Modalı kapatma fonksiyonu
  const closeModal = () => {
    setModal({ ...modal, show: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const BASE_URL = "https://localhost:7123/api/quiz";

    try {
      if (isLogin) {
        // --- GİRİŞ İŞLEMİ ---
        const response = await axios.post(`${BASE_URL}/login`, {
          email: email,
          sifre: password
        });

        // HATA KONTROLÜ (Veri boş gelirse)
        if (!response.data) {
           setModal({
             show: true,
             type: 'error',
             title: '⚠️ VERİ HATASI',
             message: 'Sunucu yanıt verdi ancak kullanıcı verisi boş geldi.'
           });
           return; 
        }

        onLoginSuccess(response.data);

      } else {
        // --- KAYIT İŞLEMİ ---
        await axios.post(`${BASE_URL}/register`, {
          adi: name,
          soyadi: surname,
          email: email,
          sifre_hash: password
        });

        // BAŞARILI KAYIT MESAJI (MODAL)
        setModal({
            show: true,
            type: 'success',
            title: '✅ KAYIT BAŞARILI',
            message: 'Hesabınız oluşturuldu! Şimdi giriş yapabilirsiniz.'
        });
        
        setIsLogin(true); // Giriş ekranına geçiş yap
      }

    } catch (error) {
      console.error("HATA DETAYI:", error);
      
      // HATA MESAJI (MODAL)
      setModal({
        show: true,
        type: 'error',
        title: '🚫 HATA',
        message: error.response?.data || "Sunucuyla bağlantı kurulamadı veya bir hata oluştu."
      });
    }
  };

  return (
    <div className="auth-container">
      
      {/* --- YENİ: BİLGİLENDİRME MODALI --- */}
      {modal.show && (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2 className="modal-header" style={{ color: modal.type === 'error' ? '#e74c3c' : '#2ecc71' }}>
                    {modal.title}
                </h2>
                <p style={{fontSize:'1.1rem', marginBottom:'20px'}}>
                    {modal.message}
                </p>
                <div className="modal-actions">
                    <button 
                        onClick={closeModal} 
                        className="confirm-yes-btn"
                        style={{ minWidth: '150px' }}
                    >
                        Tamam
                    </button>
                </div>
            </div>
        </div>
      )}
      {/* ---------------------------------- */}

      {/* --- SOL TARAF --- */}
      <div className="auth-left">
        <div className="logo-area" style={{textAlign: 'center'}}>
          <img 
            src={logoResmi} 
            alt="Oyun Logosu" 
            className="game-logo-img" 
          />
        </div>
      </div>

      {/* --- SAĞ TARAF --- */}
      <div className="auth-right">
        <div className="auth-box">
          <h2>{isLogin ? 'Giriş Yap' : 'Kayıt Ol'}</h2>
          
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="name-group">
                <input 
                  type="text" placeholder="Ad" required 
                  value={name} onChange={e => setName(e.target.value)} 
                />
                <input 
                  type="text" placeholder="Soyad" required 
                  value={surname} onChange={e => setSurname(e.target.value)} 
                />
              </div>
            )}
            
            <input 
              type="email" placeholder="E-Posta Adresi" required 
              value={email} onChange={e => setEmail(e.target.value)} 
            />
            
            <input 
              type="password" placeholder="Şifre" required 
              value={password} onChange={e => setPassword(e.target.value)} 
            />
            
            <button type="submit" className="submit-btn">
              {isLogin ? 'Oyuna Başla' : 'Kayıt Ol'}
            </button>
          </form>

          <div className="toggle-text">
            {isLogin ? "Hesabın yok mu? " : "Zaten hesabın var mı? "}
            <span onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Hemen Kayıt Ol' : 'Giriş Yap'}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}

export default LoginRegister;