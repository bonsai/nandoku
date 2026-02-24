// 難読漢字クイズゲーム - メインロジック

class NANDOKUGame {
    constructor() {
        console.log('NANDOKUGame コンストラクタ開始');
        this.currentScreen = 'start';
        this.difficulty = 'easy';
        this.currentQuestion = 0;
        this.totalQuestions = 10;
        this.score = 0;
        this.correctCount = 0;
        this.timeLeft = 30;
        this.timer = null;
        this.currentKanji = null;
        this.questions = [];
        this.learnedKanji = [];
        this.hintUsed = false;
        
        // ローカルストレージからデータを読み込み
        this.loadProgress();
        
        // イベントリスナーを設定
        this.initEventListeners();
        
        // 統計を更新
        this.updateStats();
        console.log('NANDOKUGame コンストラクタ完了');
    }
    
    // イベントリスナーの初期化
    initEventListeners() {
        // 難易度選択ボタン
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.difficulty = e.target.dataset.level;
                this.startGame();
            });
        });
        
        // 回答送信
        const submitBtn = document.getElementById('submit-btn');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                this.checkAnswer();
            });
        }
        
        // Enterキーで回答
        const answerInput = document.getElementById('answer-input');
        if (answerInput) {
            answerInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.checkAnswer();
                }
            });
        }
        
        // ヒントボタン
        const hintBtn = document.getElementById('hint-btn');
        if (hintBtn) {
            hintBtn.addEventListener('click', () => {
                this.showHint();
            });
        }
        
        // 選択肢クリック
        const choicesContainer = document.getElementById('choices');
        if (choicesContainer) {
            choicesContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('choice-btn')) {
                    // 直接回答をチェック（inputフィールドを使わない）
                    this.checkAnswer(e.target.textContent);
                }
            });
        }
        
        // 結果画面ボタン
        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.startGame();
            });
        }
        
        const homeBtn = document.getElementById('home-btn');
        if (homeBtn) {
            homeBtn.addEventListener('click', () => {
                this.showScreen('start');
            });
        }
        
        // 履歴画面
        const backBtn = document.getElementById('back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showScreen('start');
            });
        }
    }
    
    // 画面切り替え
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(`${screenName}-screen`).classList.add('active');
        this.currentScreen = screenName;
        
        if (screenName === 'start') {
            this.updateStats();
        }
        
        // クイズ画面の場合、選択肢を確実に表示
        if (screenName === 'quiz') {
            const choicesContainer = document.getElementById('choices');
            if (choicesContainer) {
                choicesContainer.style.display = 'grid';
            }
        }
    }
    
    // ゲーム開始
    startGame() {
        console.log('ゲーム開始 - 難易度:', this.difficulty);
        this.currentQuestion = 0;
        this.score = 0;
        this.correctCount = 0;
        this.learnedKanji = [];
        this.questions = [];
        
        // データ読み込み
        this.loadData().then(() => {
            console.log('データ読み込み完了 - 問題数:', this.questions.length);
            this.showScreen('quiz');
            this.showQuestion();
        }).catch(error => {
            console.error('データ読み込みエラー:', error);
        });
    }
    
    // データ読み込み
    async loadData() {
        console.log('データ読み込み開始 - 難易度:', this.difficulty);
        try {
            const response = await fetch(`data/${this.difficulty}.json`);
            if (!response.ok) throw new Error('Failed to fetch data');
            this.questions = await response.json();
            
            console.log('データ読み込み成功 - 問題数:', this.questions.length);
            
            // 問題数を調整
            if (this.questions.length < this.totalQuestions) {
                this.totalQuestions = this.questions.length;
            }
            
            // シャッフル
            this.questions.sort(() => Math.random() - 0.5);
            
        } catch (error) {
            console.error('Error loading data:', error);
            // フォールバックデータ
            this.questions = this.generateFallbackData();
            console.log('フォールバックデータ使用 - 問題数:', this.questions.length);
        }
    }
    
    // フォールバックデータ生成
    generateFallbackData() {
        const fallback = {
            easy: [
                { kanji: '明日', reading: 'あした', meaning: '今日の次の日', hint: '「あ」で始まります', example: '明日は晴れるでしょう。' },
                { kanji: '大人', reading: 'おとな', meaning: '成長した人', hint: '「お」で始まります', example: '大人の階段を登る。' },
                { kanji: '時計', reading: 'とけい', meaning: '時刻を示す器具', hint: '「と」で始まります', example: '時計を見て時間を確認する。' }
            ],
            medium: [
                { kanji: '土産', reading: 'みやげ', meaning: '旅行先で買った贈り物', hint: '「み」で始まります', example: 'お土産を買う。' },
                { kanji: '為替', reading: 'かわせ', meaning: '金銭の送金方法', hint: '「か」で始まります', example: '為替レートが変動する。' },
                { kanji: '吹雪', reading: 'ふぶき', meaning: '激しく吹く雪', hint: '「ふ」で始まります', example: '吹雪で電車が止まる。' }
            ],
            hard: [
                { kanji: '躊躇', reading: 'ちゅうちょ', meaning: '迷って進まないこと', hint: '「ちゅ」で始まります', example: '躊躇なく答える。' },
                { kanji: '蜿蜒', reading: 'えんえん', meaning: '長く続く様子', hint: '「え」で始まります', example: '山脈が蜿蜒と続く。' },
                { kanji: '魑魅魍魎', reading: 'ちみもうりょう', meaning: '様々な化け物', hint: '「ち」で始まります', example: '魑魅魍魎が跋扈する。' }
            ],
            extreme: [
                { kanji: '魑魅魍魎', reading: 'ちみもうりょう', meaning: '様々な化け物', hint: '「ち」で始まります', example: '魑魅魍魎が跋扈する。' },
                { kanji: '波瀾万丈', reading: 'はらんばんじょう', meaning: '変化に富んでいること', hint: '「は」で始まります', example: '波瀾万丈の人生。' },
                { kanji: '一攫千金', reading: 'いっかくせんきん', meaning: '一度に大金を得ること', hint: '「い」で始まります', example: '一攫千金を狙う。' }
            ],
            chinese: [
                { kanji: '龙', reading: 'りゅう', chineseReading: 'lóng', meaning: '竜', hint: '神聖な生き物', example: '龙是中国文化的象征。', quizType: 'meaning' },
                { kanji: '国', reading: 'こく', chineseReading: 'guó', meaning: '国', hint: '国家を表す', example: '中国是一个大国。', quizType: 'meaning' },
                { kanji: '爱', reading: 'あい', chineseReading: 'ài', meaning: '愛', hint: '感情の一つ', example: '我爱我的家人。', quizType: 'meaning' }
            ]
        };
        
        return fallback[this.difficulty] || fallback.easy;
    }
    
    // 問題表示
    showQuestion() {
        this.currentKanji = this.questions[this.currentQuestion];
        this.hintUsed = false;
        this.timeLeft = this.getTimeLimit();
        
        // UI更新（要素が存在する場合のみ）
        const currentQuestionEl = document.getElementById('current-question');
        if (currentQuestionEl) currentQuestionEl.textContent = this.currentQuestion + 1;
        
        const totalQuestionsEl = document.getElementById('total-questions');
        if (totalQuestionsEl) totalQuestionsEl.textContent = this.totalQuestions;
        
        const scoreEl = document.getElementById('score');
        if (scoreEl) scoreEl.textContent = this.score;
        
        const kanjiEl = document.getElementById('kanji');
        if (kanjiEl) kanjiEl.textContent = this.currentKanji.kanji;
        
        // 入力フィールドの処理（存在する場合のみ）
        const answerInput = document.getElementById('answer-input');
        if (answerInput) {
            answerInput.value = '';
            answerInput.focus();
        }
        
        // クイズモード表示
        const quizTypeLabel = document.getElementById('quiz-type-label');
        if (quizTypeLabel) {
            if (this.currentKanji.quizType === 'meaning') {
                quizTypeLabel.textContent = '意味を答えてください';
            } else {
                quizTypeLabel.textContent = '読み方を答えてください';
            }
        }
        
        // ヒントリセット（要素が存在する場合のみ）
        const hintText = document.getElementById('hint-text');
        if (hintText) hintText.classList.add('hidden');
        
        const hintBtn = document.getElementById('hint-btn');
        if (hintBtn) hintBtn.classList.remove('hidden');
        
        // フィードバック非表示
        const feedback = document.getElementById('feedback');
        if (feedback) feedback.classList.add('hidden');
        
        // 入力フィールドと選択肢の表示切り替え
        const answerSection = document.querySelector('.answer-section');
        const choicesContainer = document.getElementById('choices');
        
        // すべての難易度で四択モードを使用
        if (answerSection) answerSection.style.display = 'none';
        if (choicesContainer) {
            choicesContainer.style.display = 'grid';
            this.generateChoices();
        }
        
        // 手書き風エフェクト適用
        this.applyHandwrittenEffect();
        
        // タイマー開始
        this.startTimer();
    }
    
    // 難易度別タイムリミット
    getTimeLimit() {
        const limits = {
            easy: 30,
            medium: 25,
            hard: 20,
            extreme: 15,
            chinese: 25
        };
        return limits[this.difficulty];
    }
    
    // 選択肢生成
    generateChoices() {
        try {
            const choicesContainer = document.getElementById('choices');
            
            // コンテナが存在しない場合はエラーを投げる
            if (!choicesContainer) {
                throw new Error('選択肢コンテナが見つかりません');
            }
            
            // コンテナをクリアして表示
            choicesContainer.innerHTML = '';
            choicesContainer.style.display = 'grid';
            
            // 正解を含める（デフォルトは読み方、中国語モードの場合は意味）
            let correctAnswer;
            if (this.currentKanji.quizType === 'meaning' || this.difficulty === 'chinese') {
                correctAnswer = this.currentKanji.meaning;
            } else {
                correctAnswer = this.currentKanji.reading;
            }
            
            const choices = [correctAnswer];
            
            // 同じ難易度からダミー選択肢を追加
            const data = this.questions.filter(q => q.kanji !== this.currentKanji.kanji);
        
        // 十分なダミー選択肢がない場合はフォールバックデータを使用
        let otherAnswers = [];
        if (data.length >= 3) {
            otherAnswers = data
                .map(q => (q.quizType === 'meaning' || this.difficulty === 'chinese') ? q.meaning : q.reading)
                .filter(answer => answer && answer !== correctAnswer)
                .sort(() => Math.random() - 0.5)
                .slice(0, 3);
        }
        
        // 十分な選択肢がない場合はフォールバック
        while (otherAnswers.length < 3) {
            const fallbackAnswers = [
                'さくら', 'やまだ', 'たなか', 'すずき', 'たけだ',
                'いち', 'に', 'さん', 'よん', 'ご',
                'あめ', 'くも', 'ひかり', 'みず', 'き'
            ];
            const randomAnswer = fallbackAnswers[Math.floor(Math.random() * fallbackAnswers.length)];
            if (!otherAnswers.includes(randomAnswer) && randomAnswer !== correctAnswer) {
                otherAnswers.push(randomAnswer);
            }
        }
        
        choices.push(...otherAnswers);
        
        // シャッフル
        choices.sort(() => Math.random() - 0.5);
        
        // 選択肢ボタン生成
        choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.textContent = choice;
            btn.style.display = 'block';
            choicesContainer.appendChild(btn);
        });
        
        console.log('選択肢生成完了:', choices.length, '個の選択肢');
        console.log('現在の漢字:', this.currentKanji);
        console.log('正解:', correctAnswer);
        console.log('選択肢:', choices);
        console.log('難易度:', this.difficulty);
        console.log('クイズモード:', this.currentKanji.quizType);
        
        } catch (error) {
            console.error('選択肢生成エラー:', error);
            // エラー時のフォールバック選択肢
            const fallbackChoices = ['さくら', 'やまだ', 'たなか', 'すずき'];
            const choicesContainer = document.getElementById('choices');
            choicesContainer.innerHTML = '';
            choicesContainer.style.display = 'grid';
            
            fallbackChoices.forEach(choice => {
                const btn = document.createElement('button');
                btn.className = 'choice-btn';
                btn.textContent = choice;
                btn.style.display = 'block';
                choicesContainer.appendChild(btn);
            });
        }
    }
    
    // 手書き風エフェクト
    applyHandwrittenEffect() {
        const kanjiElement = document.getElementById('kanji');
        
        // ランダムな変形を適用
        const rotate = (Math.random() - 0.5) * 10;
        const scaleX = 0.9 + Math.random() * 0.2;
        const scaleY = 0.9 + Math.random() * 0.2;
        
        kanjiElement.style.transform = `rotate(${rotate}deg) scaleX(${scaleX}) scaleY(${scaleY})`;
        
        // ランダムに「汚れ」エフェクトを追加
        if (Math.random() > 0.5) {
            kanjiElement.style.filter = 'blur(0.5px)';
        } else {
            kanjiElement.style.filter = 'none';
        }
    }
    
    // タイマー開始
    startTimer() {
        this.stopTimer();
        const timerElement = document.getElementById('timer');
        timerElement.textContent = this.timeLeft;
        timerElement.classList.remove('warning');
        
        this.timer = setInterval(() => {
            this.timeLeft--;
            timerElement.textContent = this.timeLeft;
            
            if (this.timeLeft <= 5) {
                timerElement.classList.add('warning');
            }
            
            if (this.timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
    }
    
    // タイマー停止
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    
    // 時間切れ
    timeUp() {
        this.stopTimer();
        this.showFeedback(false, '時間切れ...');
        setTimeout(() => this.nextQuestion(), 2000);
    }
    
    // ヒント表示
    showHint() {
        if (!this.hintUsed) {
            this.hintUsed = true;
            this.score = Math.max(0, this.score - 5);
            document.getElementById('score').textContent = this.score;
            
            const hintText = document.getElementById('hint-text');
            hintText.textContent = this.currentKanji.hint;
            hintText.classList.remove('hidden');
            document.getElementById('hint-btn').classList.add('hidden');
        }
    }
    
    // 回答チェック
    checkAnswer(answer = null) {
        // 引数がない場合はinputフィールドから取得（後方互換性）
        if (!answer) {
            answer = document.getElementById('answer-input').value.trim();
            if (!answer) return;
        }
        
        this.stopTimer();
        
        // 正解判定
        let isCorrect = false;
        if (this.currentKanji.quizType === 'meaning' || this.difficulty === 'chinese') {
            isCorrect = answer === this.currentKanji.meaning;
        } else {
            isCorrect = this.checkReading(answer, this.currentKanji.reading);
        }
        
        if (isCorrect) {
            this.correctCount++;
            const points = this.calculatePoints();
            this.score += points;
            document.getElementById('score').textContent = this.score;
            
            // 学習漢字に追加
            if (!this.isAlreadyLearned(this.currentKanji.kanji)) {
                this.learnedKanji.push(this.currentKanji);
            }
            
            this.showFeedback(true, `正解！ +${points}点`);
        } else {
            this.showFeedback(false, `不正解... 正解は「${this.currentKanji.meaning || this.currentKanji.reading}」`);
        }
        
        setTimeout(() => this.nextQuestion(), 2500);
    }
    
    // 読み方チェック（ひらがな・カタカナ対応）
    checkReading(answer, correct) {
        const hiraganaAnswer = this.toHiragana(answer);
        const hiraganaCorrect = this.toHiragana(correct);
        return hiraganaAnswer === hiraganaCorrect;
    }
    
    // カタカナをひらがなに変換
    toHiragana(str) {
        return str.replace(/[\u30a1-\u30f6]/g, function(match) {
            const chr = match.charCodeAt(0) - 0x60;
            return String.fromCharCode(chr);
        });
    }
    
    // ポイント計算
    calculatePoints() {
        let basePoints = {
            easy: 10,
            medium: 15,
            hard: 20,
            extreme: 30,
            chinese: 25
        }[this.difficulty];
        
        // 時間ボーナス
        const timeBonus = Math.floor(this.timeLeft / 5);
        
        // ヒント使用ペナルティ
        const hintPenalty = this.hintUsed ? 5 : 0;
        
        return Math.max(1, basePoints + timeBonus - hintPenalty);
    }
    
    // 既習漢字チェック
    isAlreadyLearned(kanji) {
        const saved = JSON.parse(localStorage.getItem('nandoku_learned') || '[]');
        return saved.some(k => k.kanji === kanji);
    }
    
    // フィードバック表示
    showFeedback(isCorrect, message) {
        const feedback = document.getElementById('feedback');
        const feedbackText = document.getElementById('feedback-text');
        
        feedback.classList.remove('hidden', 'correct', 'wrong');
        feedback.classList.add(isCorrect ? 'correct' : 'wrong');
        
        feedbackText.textContent = message;
        
        // 選択肢ボタンのハイライト
        const choiceButtons = document.querySelectorAll('.choice-btn');
        const correctAnswer = this.currentKanji.quizType === 'meaning' || this.difficulty === 'chinese' 
            ? this.currentKanji.meaning 
            : this.currentKanji.reading;
        
        choiceButtons.forEach(btn => {
            if (btn.textContent === correctAnswer) {
                btn.classList.add('correct');
            } else if (!isCorrect && btn.classList.contains('choice-btn')) {
                btn.classList.add('wrong');
            }
        });
        
        // 漢字情報を表示
        if (!isCorrect || true) { // 常に情報を表示
            const infoHtml = `
                <div class="kanji-info">
                    <p><strong>${this.currentKanji.kanji}</strong> - ${this.currentKanji.reading}</p>
                    <p>意味: ${this.currentKanji.meaning}</p>
                    <p>例文: ${this.currentKanji.example}</p>
                    <!-- 中国語圏の漢字の場合 -->
                    ${this.currentKanji.chineseReading ? `<p>中国語読み: ${this.currentKanji.chineseReading}</p>` : ''}
                </div>
            `;
            feedback.innerHTML = `<p id="feedback-text">${message}</p>${infoHtml}`;
        }
    }
    
    // 次の問題へ
    nextQuestion() {
        this.currentQuestion++;
        
        if (this.currentQuestion >= this.totalQuestions) {
            this.endGame();
        } else {
            this.showQuestion();
        }
    }
    
    // ゲーム終了
    endGame() {
        this.stopTimer();
        this.saveProgress();
        this.showResult();
    }
    
    // 結果表示
    showResult() {
        this.showScreen('result');
        
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('correct-count').textContent = `${this.correctCount}/${this.totalQuestions}`;
        document.getElementById('new-learned').textContent = this.learnedKanji.length;
        
        // 学んだ漢字リスト
        const learnedList = document.getElementById('learned-list');
        learnedList.innerHTML = '';
        
        this.learnedKanji.forEach(kanji => {
            const item = document.createElement('div');
            item.className = 'learned-item';
            item.innerHTML = `
                <span class="kanji">${kanji.kanji}</span>
                <span class="reading">${kanji.reading}</span>
            `;
            item.addEventListener('click', () => this.showKanjiDetail(kanji));
            learnedList.appendChild(item);
        });
        
        if (this.learnedKanji.length === 0) {
            learnedList.innerHTML = '<p style="color: #888;">新しい漢字はありませんでした</p>';
        }
    }
    
    // 漢字詳細表示
    showKanjiDetail(kanji) {
        // モーダルで詳細表示
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-kanji">${kanji.kanji}</div>
                <div class="modal-reading">${kanji.reading}</div>
                <div class="modal-meaning">${kanji.meaning}</div>
                <p style="color: #888; margin-bottom: 15px;">例: ${kanji.example}</p>
                <!-- 中国語圏の漢字の場合 -->
                ${kanji.chineseReading ? `<p style="color: #888;">中国語読み: ${kanji.chineseReading}</p>` : ''}
                <button class="modal-close">閉じる</button>
            </div>
        `;
        
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        document.body.appendChild(modal);
    }
    
    // 進捗保存
    saveProgress() {
        // 学習漢字を保存
        let saved = JSON.parse(localStorage.getItem('nandoku_learned') || '[]');
        
        this.learnedKanji.forEach(kanji => {
            if (!saved.some(k => k.kanji === kanji.kanji)) {
                saved.push({
                    kanji: kanji.kanji,
                    reading: kanji.reading,
                    chineseReading: kanji.chineseReading,
                    meaning: kanji.meaning,
                    example: kanji.example,
                    quizType: kanji.quizType,
                    learnedAt: new Date().toISOString()
                });
            }
        });
        
        localStorage.setItem('nandoku_learned', JSON.stringify(saved));
        
        // プレイ回数を更新
        const plays = parseInt(localStorage.getItem('nandoku_plays') || '0') + 1;
        localStorage.setItem('nandoku_plays', plays.toString());
        
        // ハイスコアを更新
        const highScore = parseInt(localStorage.getItem('nandoku_highscore') || '0');
        if (this.score > highScore) {
            localStorage.setItem('nandoku_highscore', this.score.toString());
        }
    }
    
    // 進捗読み込み
    loadProgress() {
        // 必要に応じて実装
    }
    
    // 統計更新
    updateStats() {
        const learned = JSON.parse(localStorage.getItem('nandoku_learned') || '[]');
        const highScore = localStorage.getItem('nandoku_highscore') || '0';
        
        document.getElementById('learned-count').textContent = learned.length;
        document.getElementById('high-score').textContent = highScore;
    }
}

// ゲーム初期化
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded - ゲーム初期化開始');
    try {
        window.game = new NANDOKUGame();
        console.log('ゲーム初期化完了');
        
        // テスト関数
        window.testFourChoice = function() {
            console.log('四択テスト開始');
            if (window.game) {
                window.game.difficulty = 'easy';
                window.game.startGame();
                console.log('ゲーム開始完了 - 四択が表示されるか確認してください');
            } else {
                console.error('ゲームオブジェクトが見つかりません');
            }
        };
        
        console.log('テスト関数 testFourChoice() が利用可能です');
    } catch (error) {
        console.error('ゲーム初期化エラー:', error);
    }
});
