let canvas, ctx;

const padX = 9;
const padY = 11;

const edictA = new Image;
edictA.src = 'images/edict/a.png';
const edictB = new Image;
edictB.src = 'images/edict/b.png';
const edictC = new Image;
edictC.src = 'images/edict/c.png';
const edictD = new Image;
edictD.src = 'images/edict/d.png';

const edictFiles = [edictA.decode(), edictB.decode(), edictC.decode(), edictD.decode()];

const ruinsIcon = new Image;
ruinsIcon.src = 'images/ruins.png';
const undoIcon = new Image;
undoIcon.src = 'images/undo.png';
const templateButtonIcon = new Image;
templateButtonIcon.src = 'images/template.png';
const rulesButtonIcon = new Image;
rulesButtonIcon.src = 'images/rules.png';
const restartButtonIcon = new Image;
restartButtonIcon.src = 'images/restart.png';

let ambushCardIds = [];
let exploreCardIds = [];
let ruinsCardIds = [];

const seasonTimes = [8, 8, 7, 6]
const seasons = [0, 1, 2, 3];

const seasonColors = {
    1: 'green',
    2: 'gold',
    3: 'orange',
    4: 'cornflowerblue'
}

const seasonNames = {
    1: 'Spring',
    2: 'Summer',
    3: 'Fall',
    4: 'Winter'
}

let cardDeck, 
    discardDeck,
    previousCard,
    currentCard, 
    ruinsTriggered, 
    ruinsActive,
    gameStart,
    checkingPreviousCard,
    currentSeason,
    selectedCard,
    loaded,
    score,
    recentlyTriggered,
    scoreCards,
    exploreCards,
    ambushCards,
    ruinsCards;

async function start() {
    canvas = document.getElementById('screen');
    ctx = canvas.getContext('2d');

    ctx.fillStyle = 'black';
    ctx.font = '128px serif';
    ctx.fillText('Loading...', 720 + padX, 500 + padY);

    ambushCardIds = ['ambush.0', 'ambush.1', 'ambush.2', 'ambush.3'];
    exploreCardIds = ['explore.0', 'explore.1', 'explore.2', 'explore.3', 'explore.4', 'explore.5', 'explore.6', 'explore.7', 'explore.8', 'explore.9', 'explore.10'];
    ruinsCardIds = ['ruins.0', 'ruins.1'];

    shuffle(ambushCardIds);
    shuffle(seasons);

    setVariables();

    await Promise.all(edictFiles);
    await ruinsIcon.decode();
    await undoIcon.decode();
    await templateButtonIcon.decode();
    await rulesButtonIcon.decode();
    await restartButtonIcon.decode();
    await loadScoreCards();
    exploreCards.push(...await loadExploreCards(exploreCardIds));
    ambushCards.push(...await loadExploreCards(ambushCardIds));
    ruinsCards.push(...await loadExploreCards(ruinsCardIds));

    const ambushCard = ambushCardIds.pop();
    cardDeck = [...exploreCardIds, ...ruinsCardIds, ambushCard];
    shuffle(cardDeck);

    drawScene();
    loaded = true;
}

function setVariables() {
    cardDeck = [];
    discardDeck = [];
    previousCard = null;
    currentCard = null;
    ruinsTriggered = false;
    ruinsActive = false;
    gameStart = true;
    checkingPreviousCard = false;
    currentSeason = 1;
    selectedCard = 0;
    score = 0;
    loaded = false;
    recentlyTriggered = false,
    scoreCards = [],
    exploreCards = [],
    ambushCards = [],
    ruinsCards = [];
}

async function loadExploreCards(ids) {
    const result = [];
    for (const card of ids) {
        const [type, id] = card.split('.');
        const img = new Image;
        img.src = `images/${type}/${id}.jpg`;
        await img.decode()
        result.push(img);
    }
    return result;
}

async function loadScoreCards() {
    const img1 = new Image;
    img1.src = `images/scoring/${seasons[0]}/${randomInteger(3)}.jpg`;
    await img1.decode();
    scoreCards.push({
        x: 1035 + padX,
        y: 25 + padY,
        img: img1
    })

    const img2 = new Image;
    img2.src = `images/scoring/${seasons[1]}/${randomInteger(3)}.jpg`;
    await img2.decode();
    scoreCards.push({
        x: 1470 + padX,
        y: 25 + padY,
        img: img2
    })

    const img3 = new Image;
    img3.src = `images/scoring/${seasons[2]}/${randomInteger(3)}.jpg`;
    await img3.decode();
    scoreCards.push({
        x: 1035 + padX,
        y: 545 + padY,
        img: img3
    })

    const img4 = new Image;
    img4.src = `images/scoring/${seasons[3]}/${randomInteger(3)}.jpg`;
    await img4.decode();
    scoreCards.push({
        x: 1470 + padX,
        y: 545 + padY,
        img: img4
    })
}

async function keyPressed(e) {  
    if (!loaded || recentlyTriggered) {
        return;
    }

    if (e.keyCode === 37 && previousCard) {
        checkingPreviousCard = !checkingPreviousCard;
        drawScene();
        return;
    }

    if (selectedCard || ![17, 32, 39].includes(e.keyCode)) {
        return;
    }
    
    if (checkingPreviousCard) {
        checkingPreviousCard = false;
        drawScene();
        return;
    }

    await triggerNextCard()
}

async function triggerNextCard() {
    recentlyTriggered = true;
    setTimeout(() => {
        recentlyTriggered = false;
      }, '500');

      if (gameStart) {
        gameStart = false;
        drawScene();
        return;
      }

    if (score >= seasonTimes[currentSeason-1]) {
        if (currentCard) {
            previousCard = currentCard;
            currentCard = null;
            
            drawScene();
            return;
        }
        if (currentSeason === 4) {
            if (currentCard) {
                previousCard = currentCard;
                currentCard = null;
            }
            drawScene();
            return;
        }
        currentSeason++;
        score = 0;
        ruinsActive = false;

        const ambushCard = ambushCardIds.pop();
        cardDeck = [...cardDeck, ...discardDeck, ambushCard];
        discardDeck = [];
        shuffle(cardDeck);
        currentCard = null;
        previousCard = null;
        drawScene();
        return;
    }

    await drawFromCardDeck();
}

async function mouseClick(canvas, event) {
    if (!loaded) {
        return;
    }

    if (checkingPreviousCard) {
        checkingPreviousCard = false;
        drawScene();
        return;
    }

    if (selectedCard) {
        selectedCard = 0;
        drawScene();
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const calcX = Math.max(rect.width, rect.height * 9 / 16);
    const calcY = Math.max(rect.height, rect.width / 16 / 9);
    
    const x = (event.clientX - Math.round(rect.left)) / (calcX / 1920);
    const y = (event.clientY / (calcY / 1080));

    if (x >= 800 + padX && x <= 1010 + padX && y >= 965 + padY && y <= 1045 + padY) {
        return window.open('/doc/Rules.pdf');
    }

    if (gameStart && x >= 800 + padX && x <= 1010 + padX && y >= 840 + padY && y <= 940 + padY) {
        window.open('/doc/Map.pdf');
    }

    if (previousCard && x >= 810 + padX && y >= 20 + padY && x<= 906 + padX && y <= 116 + padY) {
        checkingPreviousCard = !checkingPreviousCard;
        drawScene();
        return;
    }

    if (currentSeason === 4 && !currentCard && score > 0) {
        if (x >= 230 + padX && x <= 560 + padX && y >= 500 + padY && y <= 650 + padY && !recentlyTriggered) {
            ctx.clearRect(0, 0, 1920, 1080);
            return start();
        }
    }

    if (x >= padX && x <= 779 + padX && y >= padY && y <= 1071 + padY && !recentlyTriggered) {
        await triggerNextCard();
        return;
    }
    
    let row = 0, column = 0;

    if (x >= 1035 + padX && x <= 1448 + padX) column = 1;
    if (x >= 1470 + padX && x <= 1883 + padX) column = 2;
    if (y >= 25 + padY && y <= 525 + padY) row = 1;
    if (y >= 545 + padY && y <= 1045 + padY) row = 2;

    if (row === 1 && column === 1) selectedCard = 1;
    else if (row === 1 && column === 2) selectedCard = 2;
    else if (row === 2 && column === 1) selectedCard = 3;
    else if (row === 2 && column === 2) selectedCard = 4;

    if (selectedCard) {
        drawScene();
    }
}

async function drawFromCardDeck() {
   if (ruinsActive && currentCard.type === 'explore') {
        ruinsActive = false;
    }

    previousCard = currentCard;
    processCard(cardDeck.pop())
    
    switch (currentCard.type) {
        case 'explore': 
            score += getScore(currentCard.id); 
            discardDeck.push(currentCard.code); 
            if (ruinsTriggered) {
                ruinsTriggered = false;
                ruinsActive = true;
            }
            break;
        case 'ruins': 
            ruinsTriggered = true; 
            discardDeck.push(currentCard.code); 
            break;
    }

    animateDrawingCard();
}

function processCard(code) {
    const [type, id] = code.split('.');

    let img;
    switch (type) {
        case 'explore':
            img = exploreCards[id];
            break;
        case 'ruins':
            img = ruinsCards[id];
            break;
        case 'ambush':
            img = ambushCards[id];
            break;
    }

    currentCard = {
        code,
        type,
        id,
        img
    };
}

function animateDrawingCard() {
    const percent = previousCard ? -90 : 0;

    setTimeout(() => {
        redrawCard(percent)
    }, 10);
}

function redrawCard(percent) {
    const image = percent >= 0 ? currentCard.img : previousCard.img;

    ctx.clearRect(padX, padY, 776, 1058);
    ctx.drawImage(image, 388-Math.abs(percent)*3.88, padY, 7.76*Math.abs(percent), 1058);

    if (percent < 100) {
        setTimeout(() => {
            redrawCard(percent+5);
        }, 10);
    } else {
        drawScene();
    }
}

function drawScene() {
    ctx.clearRect(0, 0, 1920, 1080);

    drawScoreCards();
    drawCard();
    drawRuins();
    drawScore();
    drawButtons();
}

function drawButtons() { 
        ctx.drawImage(rulesButtonIcon, 800 + padX, 965 + padY, 209, 79);

        if (previousCard) {
            if (!checkingPreviousCard) {
                ctx.globalAlpha = 0.25;
            }
            ctx.drawImage(undoIcon, 810 + padX, 20 + padY, 96, 96);
            ctx.globalAlpha = 1;
        }
        
        if (gameStart) {
            ctx.drawImage(templateButtonIcon, 800 + padX, 840 + padY, 209, 99);
        }
}

function drawCard() {
    if (checkingPreviousCard) {
        ctx.drawImage(previousCard.img, padX, padY, 776, 1058);
        ctx.beginPath();
        ctx.strokeStyle = 'red';
        ctx.lineWidth = "15";
        ctx.rect(8 + padX, 8 + padY, 760, 1042);
        ctx.stroke();
        return;
    }
    if (currentCard) {
        ctx.drawImage(currentCard.img, padX, padY, 776, 1058);
        return;
    }
    drawPlacehodler()
}

function drawPlacehodler() {
    let text = seasonNames[currentSeason];
    ctx.fillStyle = seasonColors[currentSeason];

    if (gameStart) {
        text = 'Cartographers';
        ctx.fillStyle = 'purple';
    }
    else if (score > 0) {
        text = 'End of ' + seasonNames[currentSeason];
    }

    ctx.beginPath();
    ctx.lineWidth = "6";
    ctx.strokeStyle = 'black';
    ctx.rect(3 + padX, 3 + padY, 770, 1052);
    ctx.stroke();

    ctx.font = '96px serif';
    ctx.textAlign = "center";
    ctx.fillText(text, 393 + padX, 200 + padY);
    ctx.textAlign = "left";

    if (currentSeason === 4 && score > 0) {
        ctx.drawImage(restartButtonIcon, 230 + padX, 500 + padY, 330, 150);
        return;
    }

    ctx.font = '64px serif';
    ctx.fillStyle = 'gray';
    ctx.fillText('To Start:', 120 + padX, 400 + padY);
    ctx.fillText('Click Here', 320 + padX, 500 + padY);
    ctx.fillText('Or Press: ', 120 + padX, 600 + padY);
    ctx.fillText('Right Arrow ', 320 + padX, 700 + padY);
    ctx.fillText('Control ', 320 + padX, 800 + padY);
    ctx.fillText('Or Space', 320 + padX, 900 + padY);
}

async function drawRuins() {
    if (!currentCard) {
        return;
    }
    if (currentCard.type === 'ambush') {
        return;
    }
    if (!ruinsTriggered && !ruinsActive) {
        return;
    }
    ctx.drawImage(ruinsIcon, 803 + padX, 700 + padY, 206, 192);
}

 function drawScore() {
    ctx.font = '128px serif';
    ctx.fillStyle = seasonColors[currentSeason];
    ctx.fillText(`${currentSeason}/4`, 825 + padX, 280 + padY);
    ctx.fillStyle = score >= seasonTimes[currentSeason-1] ? 'red' : 'black';
    ctx.fillText(`${score}/${seasonTimes[currentSeason-1]}`, 825 + padX, 430 + padY);
}

function drawScoreCards() {
    if (selectedCard) {
        ctx.drawImage(scoreCards[selectedCard-1].img, 1035 + padX, 5 + padY, 867, 1050);
        return;
    }

    ctx.drawImage(scoreCards[0].img, scoreCards[0].x, scoreCards[0].y, 413, 500);
    ctx.drawImage(scoreCards[1].img, scoreCards[1].x, scoreCards[1].y, 413, 500);
    ctx.drawImage(scoreCards[2].img, scoreCards[2].x, scoreCards[2].y, 413, 500);
    ctx.drawImage(scoreCards[3].img, scoreCards[3].x, scoreCards[3].y, 413, 500);

    drawEdicts()
}


function drawEdicts() {
    [edictA, edictB, edictC, edictD].forEach((edict, index) => {
        const x = index === 0 || index === 2 ? 990 : 1425;
        const y = index === 0 || index === 1 ? 0 : 520;
        ctx.globalAlpha = getAlpha(index);
        ctx.drawImage(edict, x + padX, y + padY, 109, 158);
        ctx.globalAlpha = 1;
    });
}

function getAlpha(edict) {
    if (gameStart) {
        return 1;
    }

    switch (edict) {
        case 0: return currentSeason === 1 || currentSeason === 4 ? 1 : 0.33;
        case 1: return currentSeason === 1 || currentSeason === 2 ? 1 : 0.33;
        case 2: return currentSeason === 2 || currentSeason === 3 ? 1 : 0.33;
        case 3: return currentSeason === 3 || currentSeason === 4 ? 1 : 0.33;
    }
}

function getScore(id){
    switch (parseInt(id)) {
        case 0: case 1: case 7: case 8: case 9: case 10:
            return 2;
        case 3: case 4: case 5: case 6:
            return 1;
        case 2:
            return 0;
    }
}

function randomInteger(max) {
    return Math.floor(Math.random() * (max + 1));
}

function shuffle(array) {
    let currentIndex = array.length;
    while (currentIndex != 0) {
      let randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [
        array[randomIndex], array[currentIndex]];
    }
  }