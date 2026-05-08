import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; 

function Scoreboard({ user, goBack }) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('genel');

  // --- SAYFALAMA STATE'LERİ ---
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState(1); // Input kutusundaki değer
  const scoresPerPage = 10; 

  const BASE_URL = "https://localhost:7123/api/quiz"; 
  const currentUserId = user?.kullanici_id || user?.KullaniciId || user?.id;

  useEffect(() => {
    fetchScores();
  }, [viewMode]);

  // Sayfa değişince Input'u da güncelle (Örn: İleri basınca kutuda 2 yazsın)
  useEffect(() => {
    setPageInput(currentPage);
  }, [currentPage]);

  const fetchScores = () => {
    setLoading(true);
    axios.get(`${BASE_URL}/skorlar?tur=${viewMode}`)
      .then(res => {
        setScores(res.data);
        setLoading(false);
        setCurrentPage(1);
      })
      .catch(err => {
        console.error("Skorlar çekilemedi:", err);
        setLoading(false);
      });
  };

  // --- HESAPLAMALAR ---
  const myIndex = scores.findIndex(s => s.kullaniciId === currentUserId);
  const myRank = myIndex + 1; 
  const myData = scores[myIndex];

  const indexOfLastScore = currentPage * scoresPerPage;
  const indexOfFirstScore = indexOfLastScore - scoresPerPage;
  const currentScores = scores.slice(indexOfFirstScore, indexOfLastScore);
  const totalPages = Math.ceil(scores.length / scoresPerPage) || 1;

  // --- SAYFAYA GİT FONKSİYONU ---
  const handlePageJump = (e) => {
    e.preventDefault(); // Sayfa yenilenmesini engelle
    const pageNumber = parseInt(pageInput);

    if (pageNumber >= 1 && pageNumber <= totalPages) {
        setCurrentPage(pageNumber);
    } else {
        alert(`Lütfen 1 ile ${totalPages} arasında geçerli bir sayfa giriniz.`);
        setPageInput(currentPage); // Hatalıysa eski sayfaya dön
    }
  };

  const formatDate = (dateString) => {
    const options = { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('tr-TR', options);
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <span className="rank-icon">🥇</span>;
    if (rank === 2) return <span className="rank-icon">🥈</span>;
    if (rank === 3) return <span className="rank-icon">🥉</span>;
    return <span className="rank-text">#{rank}</span>;
  };

  return (
    <div className="scoreboard-screen">
      <div className="scoreboard-box">
        
        <h2 className="scoreboard-title">🏆 Liderlik Tablosu</h2>

        <div className="tabs-container">
          <button 
              className={`tab-btn ${viewMode === 'genel' ? 'active-tab' : ''}`}
              onClick={() => setViewMode('genel')}
          >
              Genel Sıralama
          </button>
          <button 
              className={`tab-btn ${viewMode === 'haftalik' ? 'active-tab' : ''}`}
              onClick={() => setViewMode('haftalik')}
          >
              Bu Hafta
          </button>
        </div>

        {myIndex !== -1 && (
            <div className="user-stats-card">
                <div className="stat-item">
                    <span className="stat-label">Sıralama</span>
                    <span className="stat-value">#{myRank}</span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Puan</span>
                    <span className="stat-value">{myData.puan}</span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Doğru/Soru</span>
                    <span className="stat-value">{myData.dogruSayisi}/{myData.soruSayisi}</span>
                </div>
            </div>
        )}

        <div className="table-wrapper">
          {loading ? (
            <div style={{textAlign:'center', marginTop:'50px'}}>Yükleniyor...</div>
          ) : (
            <table className="score-table">
                <thead>
                    <tr>
                    <th>Sıra</th>
                    <th>Oyuncu</th>
                    <th>Puan</th>
                    <th>Tarih</th>
                    </tr>
                </thead>
                <tbody>
                    {currentScores.length > 0 ? currentScores.map((score, index) => {
                        const rank = indexOfFirstScore + index + 1;
                        const isMe = score.kullaniciId === currentUserId;

                        return (
                            <tr key={index} className={`table-row ${isMe ? "highlight-row" : ""}`}>
                                <td>{getRankIcon(rank)}</td>
                                <td style={{fontWeight: isMe ? 'bold' : 'normal'}}>
                                    {score.adSoyad} {isMe && "(Sen)"}
                                </td>
                                <td style={{color: '#2ecc71', fontWeight:'bold'}}>
                                    {score.puan} P
                                </td>
                                <td style={{fontSize:'0.9rem', color:'#bdc3c7'}}>
                                    {formatDate(score.tarih)}
                                </td>
                            </tr>
                        );
                    }) : (
                        <tr>
                            <td colSpan="4" style={{textAlign:'center', padding:'30px'}}>
                                Henüz kayıtlı skor yok.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
          )}
        </div>

        {/* --- GÜNCELLENMİŞ SAYFALAMA ALANI --- */}
        <div className="pagination">
            <button 
                onClick={() => setCurrentPage(c => Math.max(1, c - 1))} 
                disabled={currentPage === 1} 
                className="page-btn"
            >
                &lt;
            </button>
            
            {/* Sayfaya Git Kısmı */}
            <form onSubmit={handlePageJump} className="page-jump-container">
                <input 
                    type="number" 
                    min="1"
                    max={totalPages}
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    className="page-input"
                />
                <span className="page-info">/ {totalPages}</span>
                <button type="submit" className="go-btn">Git</button>
            </form>
            
            <button 
                onClick={() => setCurrentPage(c => Math.min(totalPages, c + 1))} 
                disabled={currentPage === totalPages} 
                className="page-btn"
            >
                &gt;
            </button>
        </div>

        <button onClick={goBack} className="back-btn">Ana Menüye Dön</button>
      
      </div>
    </div>
  );
}

export default Scoreboard;