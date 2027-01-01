$(document).ready(function () {
    const storageKey = 'aku_pro_blockchain';
    let currentDifficulty = parseInt($('#difficultySlider').val());

    // --- 1. BLOCKCHAIN MANTIĞI ---
    class Blockchain {
        constructor() {
            this.chain = this.getChainFromStorage();
        }

        getChainFromStorage() {
            let storedChain = localStorage.getItem(storageKey);
            if (!storedChain) {
                let genesisBlock = this.createBlock(0, "Akü Coders Başlangıç Bloğu", "0", 0);
                this.saveChainToStorage([genesisBlock]);
                return [genesisBlock];
            }
            return JSON.parse(storedChain);
        }

        saveChainToStorage(chain = this.chain) {
            localStorage.setItem(storageKey, JSON.stringify(chain));
        }

        static calculateHash(index, prevHash, timestamp, data, nonce) {
            return CryptoJS.SHA256(index + prevHash + timestamp + data + nonce).toString();
        }

        createBlock(index, data, prevHash, nonce) {
            const timestamp = new Date().toISOString();
            const hash = Blockchain.calculateHash(index, prevHash, timestamp, data, nonce);
            return { index, timestamp, data, prevHash, nonce, hash };
        }

        validateChain() {
            for (let i = 0; i < this.chain.length; i++) {
                let currentBlock = this.chain[i];
                let recalculatedHash = Blockchain.calculateHash(
                    currentBlock.index, currentBlock.prevHash, currentBlock.timestamp, currentBlock.data, currentBlock.nonce
                );
                if (currentBlock.hash !== recalculatedHash) return false;
                if (i > 0 && currentBlock.prevHash !== this.chain[i - 1].hash) return false;
            }
            return true;
        }

        mineBlock(dataInput, difficultyLevel, progressCallback) {
            return new Promise((resolve) => {
                let lastBlock = this.chain[this.chain.length - 1];
                let newIndex = lastBlock.index + 1;
                let newPrevHash = lastBlock.hash;
                let timestamp = new Date().toISOString();
                let nonce = 0;
                let hash = Blockchain.calculateHash(newIndex, newPrevHash, timestamp, dataInput, nonce);

                let miningInterval = setInterval(() => {
                    if (hash.substring(0, difficultyLevel) !== "0".repeat(difficultyLevel)) {
                        nonce++;
                        hash = Blockchain.calculateHash(newIndex, newPrevHash, timestamp, dataInput, nonce);
                        if (nonce % 500 === 0) progressCallback(nonce, hash);
                    } else {
                        clearInterval(miningInterval);
                        let newBlock = { index: newIndex, timestamp, data: dataInput, prevHash: newPrevHash, hash, nonce };
                        this.chain.push(newBlock);
                        this.saveChainToStorage();
                        resolve({ newBlock, totalNonce: nonce });
                    }
                }, 0);
            });
        }

        updateBlockData(index, newData) {
            this.chain[index].data = newData;
            this.saveChainToStorage();
        }

        resetChain() {
            localStorage.removeItem(storageKey);
            this.chain = this.getChainFromStorage();
        }
    }

    const myBlockchain = new Blockchain();

    // --- 2. ARAYÜZ (UI) GÜNCELLEMELERİ ---
    function renderUI() {
        const $container = $('#chainContainer');
        const $ledgerBody = $('#ledgerBody');
        const $topologyMap = $('#topologyMap'); // Yeni Topoloji Radarı
        
        $container.empty();
        $ledgerBody.empty();
        $topologyMap.empty();
        
        let isChainValid = myBlockchain.validateChain();
        let chainBrokenAtIndex = -1; // Zincirin nerede koptuğunu tespit et

        // Dashboard Güncellemesi
        $('#statTotalBlocks').text(myBlockchain.chain.length);
        const $statStatus = $('#statStatus');
        
        if (isChainValid) {
            $statStatus.removeClass('status-danger').addClass('status-safe').text('GÜVENLİ');
        } else {
            $statStatus.removeClass('status-safe').addClass('status-danger').text('HACKLENDİ (GEÇERSİZ)');
        }

        myBlockchain.chain.forEach((block, i) => {
            let recalculatedHash = Blockchain.calculateHash(block.index, block.prevHash, block.timestamp, block.data, block.nonce);
            let isBlockValid = (recalculatedHash === block.hash);
            
            // Eğer önceki bloğun hash'i eşleşmiyorsa veya zincir daha önce kırıldıysa bu blok da geçersizdir
            if (i > 0 && block.prevHash !== myBlockchain.chain[i - 1].hash) isBlockValid = false;
            if (!isBlockValid && chainBrokenAtIndex === -1) chainBrokenAtIndex = i;
            if (chainBrokenAtIndex !== -1 && i >= chainBrokenAtIndex) isBlockValid = false;

            // 1. YENİ: Topoloji Haritasının Çizimi (Radar Düğümleri)
            let nodeClass = isBlockValid ? 'cyber-node' : 'cyber-node hacked';
            let nodeHtml = `<div class="${nodeClass}" title="Blok #${block.index}\nHash: ${block.hash}">${block.index}</div>`;
            $topologyMap.append(nodeHtml);

            // Eğer topoloji haritası çok uzarsa otomatik sağa kaydır
            $topologyMap.scrollLeft($topologyMap[0].scrollWidth);

            // 2. Görsel Kartların Çizimi
            let cardClass = isBlockValid ? 'block-card' : 'block-card invalid';
            let cardHtml = `
                <div class="${cardClass}" data-index="${block.index}">
                    <div class="block-header">
                        <span class="block-badge">Blok #${block.index}</span>
                        <span>${new Date(block.timestamp).toLocaleString('tr-TR')}</span>
                    </div>
                    <div class="block-details">
                        <div class="detail-row">
                            <span class="detail-label">Nonce (Deneme):</span>
                            <span class="detail-value">${block.nonce}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Veri (Düzenle - Hack Testi):</span>
                            <input type="text" class="detail-value editable-data" value="${block.data}" data-index="${block.index}">
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Önceki Hash:</span>
                            <span class="detail-value">${block.prevHash}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Blok Hash Değeri:</span>
                            <span class="detail-value hash-text">${block.hash}</span>
                        </div>
                    </div>
                </div>
            `;
            $container.append(cardHtml);

            // 3. Ledger Tablosunun Çizimi
            let rowClass = isBlockValid ? '' : 'invalid-row';
            let shortData = block.data.length > 30 ? block.data.substring(0, 30) + '...' : block.data;
            let tableRowHtml = `
                <tr class="${rowClass}">
                    <td>#${block.index}</td>
                    <td>${new Date(block.timestamp).toLocaleString('tr-TR')}</td>
                    <td>${block.nonce}</td>
                    <td>${shortData}</td>
                    <td class="ledger-hash">${block.hash}</td>
                </tr>
            `;
            $ledgerBody.append(tableRowHtml);
        });
    }

    // --- 3. KULLANICI ETKİLEŞİMLERİ ---

    $('#difficultySlider').on('input', function() {
        currentDifficulty = parseInt($(this).val());
        $('#diffValue').text(currentDifficulty);
        $('#statDifficulty').text(currentDifficulty);
    });

    $('#mineBlockBtn').click(function () {
        let dataInput = $('#blockData').val().trim();
        if (!dataInput) {
            alert("Lütfen bloğa eklenecek veriyi girin!");
            return;
        }

        let $btn = $(this);
        $btn.prop('disabled', true);
        $('#btnText').hide();
        $('#loading').show();
        $('#miningLogs').text(`Zorluk: ${currentDifficulty} | Hash aranıyor... Lütfen bekleyin.`);

        myBlockchain.mineBlock(dataInput, currentDifficulty, (nonce, hash) => {
            $('#miningLogs').text(`Deneme: ${nonce} - Aranan Hash: ${hash.substring(0, 15)}...`);
        }).then(({ totalNonce }) => {
            $('#miningLogs').text(`Blok başarıyla bulundu! Toplam Deneme: ${totalNonce}`);
            $('#blockData').val('');
            $('#btnText').show();
            $('#loading').hide();
            $btn.prop('disabled', false);
            renderUI();
        });
    });

    $(document).on('input', '.editable-data', function () {
        let indexToUpdate = $(this).data('index');
        let newData = $(this).val();
        myBlockchain.updateBlockData(indexToUpdate, newData);
        renderUI();
    });

    $('#validateChainBtn').click(function () {
        renderUI();
        let isValid = myBlockchain.validateChain();
        alert(isValid ? "Ağ taraması tamamlandı: Sistem Tamamen Güvenli." : "DİKKAT: AĞ HACKLENDİ! Geçersiz bloklar tespit edildi.");
    });

    $('#resetChainBtn').click(function () {
        if (confirm("Tüm sistemi sıfırlamak istediğinize emin misiniz?")) {
            myBlockchain.resetChain();
            renderUI();
            $('#miningLogs').text('');
        }
    });

    // YENİ: CSV DENETİM RAPORU DIŞA AKTARMA (EXPORT)
    $('#exportCsvBtn').click(function () {
        // Excel/CSV'de Türkçe karakter sorunu olmaması için UTF-8 BOM ekliyoruz
        let csvContent = "\uFEFF"; 
        csvContent += "Blok No;Tarih;Nonce;Veri;Onceki Hash;Blok Hash Degeri\n"; // Başlıklar (Sütun ayırıcı olarak noktalı virgül kullandık)

        myBlockchain.chain.forEach(block => {
            // Verinin içindeki olası noktalı virgül veya yeni satırları temizle
            let safeData = block.data.replace(/;/g, ",").replace(/\n/g, " ");
            let row = `${block.index};${block.timestamp};${block.nonce};"${safeData}";${block.prevHash};${block.hash}`;
            csvContent += row + "\n";
        });

        // Blob nesnesi oluşturup indirme tetiklemesi
        let blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        let url = URL.createObjectURL(blob);
        let link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "AkuCoders_Denetim_Raporu.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Başlangıç Çizimi
    renderUI();
});