const channel = new BroadcastChannel("myChannel");
const btnHistory = document.getElementById("history");
var historyOfText = [];
var historyOfBibleVerse = [];
const songVerseDiv = document.getElementById("song");
const songElements = songVerseDiv.querySelectorAll("p");
let songVerses = Array.from(songElements);
let currentSongIndex = 0;
let currentVerseIndex = -1;
var btnCopy = document.getElementById("copyHistoryButton");


function processMessage(inputMessage) {
  let unEditedMessage = inputMessage;
  let regexBold = /\*(.*?)\*/g;
  let regexItalic = /_(.*?)_/g;
  unEditedMessage = unEditedMessage.replace(regexBold, '<span>$1</span>');
  result = unEditedMessage.replace(regexItalic, '<em>$1</em>');
  return result;
}

function sendMessage(senderChannel, message, contentType = "text", verseAri = null, options = {}){
  let fadeInCheckbox = document.getElementById("fade-in-checkbox");

  if (!contentType) {
    const selectedTab = localStorage.getItem("selectedTab") || "text";
    if (selectedTab === "bibleText") contentType = "bible";
    else if (selectedTab === "songs") contentType = "song";
    else contentType = "text";
  }

  if (contentType === "song" && typeof sanitizeSongMarkup === "function") {
    message = sanitizeSongMarkup(message);
  }

  let messageToSend = {
    fadein: fadeInCheckbox.checked,
    messageContent: message,
    messageType: contentType,
    contentType: contentType,
    animate: options.animate !== false
  };
  window.lastSentMessageType = contentType;
  if (contentType === "bible" && verseAri) {
    window.lastDisplayedBibleVerseAri = verseAri;
  }
  localStorage.setItem("obs-bible-fadein-checkbox", fadeInCheckbox.checked);
  senderChannel.postMessage(messageToSend);
}

document.getElementById("sendButton").addEventListener("click", () => {
  let messageInput = document.getElementById("messageInput").value;
  const message = processMessage(removeTrailingLineBreaks(messageInput));
  sendMessage(channel, message, "text");
  historyOfText.push(message);
});


function doc_keyUp(e) {
  let lastSavedTab = localStorage.getItem("selectedTab");

  // this would test for whichever key is 40 (down arrow) and the ctrl key at the same time
  if (e.ctrlKey && e.code === 'ArrowDown' && lastSavedTab === "text") {
    let messageInput = document.getElementById("messageInput").value;
    const message = processMessage(removeTrailingLineBreaks(messageInput));
    sendMessage(channel, message, "text");
    historyOfText.push(message);
  }
}


function doc_spaceBarUp(e) {
  let lastSavedTab = localStorage.getItem("selectedTab");
  let spaceBarCheckBox = document.getElementById("spacebar-checkbox");
  localStorage.setItem("obs-bible-spacebar-checkbox", spaceBarCheckBox.checked);

  // this would test for whichever key is 40 (down arrow) and the ctrl key at the same time
  if (e.code === 'Space' && lastSavedTab === "text" && spaceBarCheckBox.checked === true) {
    let messageInput = document.getElementById("messageInput").value;
    const message = processMessage(removeTrailingLineBreaks(messageInput));
    sendMessage(channel, message, "text");
    historyOfText.push(message);
  }
}


// songVerses.forEach((verse, index) => {
//   verse.addEventListener("click", (event) => {
//     if (event.target.tagName === "P") {
//       const message = processMessage(event.target.textContent);
//       sendMessage(channel, message);

//     }
//   });
// });



// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const displaySongVerseByVerse = () => {
    let songDiv = document.getElementById("song-display");

    let divElements = songDiv.querySelectorAll("div");

    let songVerses = Array.from(divElements);

    let currentSongVerse = null;
    let currentSongVerseIndex= -1;
    var songIntervalId;
    var isSongRunning = false;

    songVerses.forEach((verse, index) => {
      
      verse.addEventListener("click", (event) => {
        let displayLineByLine = document.getElementById("obs-bible-display-song-line-by-line");
        
        if (displayLineByLine.checked === false){
          currentSongVerse = verse;
          currentSongVerseIndex = index;
          
          let verseMessage = processMessage(verse.innerHTML);
          sendMessage(channel, verseMessage, "song");
          verse.classList.add("selected");

          songVerses.forEach((v, i) => {
            if (i !== index) {
              v.classList.remove("selected");
            }
          });
        }
      });
    });

    let moveToPreviousVerse = ()=>{
      if(currentSongVerseIndex > 0){
        currentSongVerseIndex--;
        const message = songVerses[currentSongVerseIndex].innerHTML;
        sendMessage(channel, message, "song");

        // get the height of the display area
        const displayVerse = document.getElementById('song');

        const currentVerse = songVerses[currentSongVerseIndex];
        const nextVerse = songVerses[currentSongVerseIndex + 1];

        const parentNode = currentVerse.parentNode;

        // change the backgroundColor of the current verse
        nextVerse.classList.remove("selected");
        currentVerse.classList.add("selected");

        const lineHeight = songVerses[currentSongVerseIndex].offsetHeight;
        const parentTop = parentNode.offsetTop;

        // Calculate scrollTop to center the current line in the parent container
        const scrollTop = parentTop + currentVerse.offsetTop - (lineHeight / 2);

        displayVerse.scrollTop = scrollTop;
      }else{
        currentSongVerseIndex = 0;
      }
    }

    // Event listener for Previous button
    document.getElementById("prev-line").addEventListener("click", () => {
      moveToPreviousVerse();
    });

    let moveToNextVerse = ()=>{
      if(currentSongVerseIndex < songVerses.length -1){
        currentSongVerseIndex++;
        const message = songVerses[currentSongVerseIndex].innerHTML;
        sendMessage(channel, message, "song");

        // get the height of the display area
        const displayVerse = document.getElementById('song');

        const currentVerse = songVerses[currentSongVerseIndex];
        const previousVerse = songVerses[currentSongVerseIndex - 1];

        const parentNode = currentVerse.parentNode;

        // change the backgroundColor of the current verse
        if (currentSongVerseIndex !== 0){
          previousVerse.classList.remove("selected");
        }
        currentVerse.classList.add("selected");

        const lineHeight = songVerses[currentSongVerseIndex].offsetHeight;
        const parentTop = parentNode.offsetTop;

        const scrollTop = parentTop + currentVerse.offsetTop - (lineHeight / 2);
        displayVerse.scrollTop = scrollTop;


      }else{
        currentSongVerseIndex = 0;
        const message = songVerses[currentSongVerseIndex].innerHTML;
        sendMessage(channel, message, "song");
        const currentVerse = songVerses[currentSongVerseIndex];
        const previousVerse = songVerses[songVerses.length - 1];
        previousVerse.classList.remove("selected");
        currentVerse.classList.add("selected");
      }
    }

    
    document.getElementById("next-line").addEventListener("click", () => {
      moveToNextVerse();
    });

    document.getElementById("start-song-button").addEventListener("click", (event) => {
    let timer = parseInt(document.getElementById("song-line-duration").value, 10);

    if(timer > 0){
      if (!isSongRunning) {
        let timerValue = timer;
        const timerElement = document.getElementById("countdown-timer");
        if (timerElement) timerElement.innerText = timerValue + "s";
        
        songIntervalId = setInterval(() => {
          timerValue--;
          if (timerValue <= 0) {
            moveToNextVerse();
            timerValue = parseInt(document.getElementById("song-line-duration").value, 10) || timer;
          }
          if (timerElement) timerElement.innerText = timerValue + "s";
        }, 1000);
        document.getElementById("start-song-button").value = "Stop";
        isSongRunning = true;
      } else {
        clearInterval(songIntervalId);
        document.getElementById("start-song-button").value = "Start";
        const timerElement = document.getElementById("countdown-timer");
        if (timerElement) timerElement.innerText = "0s";
        isSongRunning = false;
      }
    }

  });

  document.addEventListener("keydown", function(event) {
    let lastSavedTab = localStorage.getItem("selectedTab");
    if (event.key === "ArrowDown" && lastSavedTab === "songs") {
      moveToNextVerse();
    } else if (event.key === "ArrowUp" && lastSavedTab === "songs") {
      moveToPreviousVerse();
    }
  });
}

// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++


// Function to display songs
const displaySongLineByLine = ()=>{
  let songDiv = document.getElementById("song-display");

  let pElements = songDiv.querySelectorAll("p");

  let songLines = Array.from(pElements);

  let currentLine = null;
  let currentLineIndex = -1;
  var songIntervalId;
  var isSongRunning = false;

  songLines.forEach((line, index) => {

    line.addEventListener("click", (event) => {
      const displayLineByLine = document.getElementById("obs-bible-display-song-line-by-line");
      
      if (displayLineByLine.checked === true){
        currentLine = line;
        currentLineIndex = index;
        
        const message = processMessage(line.innerHTML);
        sendMessage(channel, message, "song");
        line.classList.add("selected");
        songLines.forEach((v, i) => {
          if (i !== index) {
            v.classList.remove("selected");
          }
        });
      }
    }, true);
  });

  const moveToPreviousLine = ()=>{
    if(currentLineIndex > 0){
      currentLineIndex--;
      const message = songLines[currentLineIndex].innerText;
      sendMessage(channel, message, "song");

      // get the height of the display area
      const displayLine = document.getElementById('song');

      const currentLine = songLines[currentLineIndex];
      const nextLine = songLines[currentLineIndex + 1];

      const parentNode = currentLine.parentNode;

      // change the backgroundColor of the current verse
      nextLine.classList.remove("selected");
      currentLine.classList.add("selected");

      const lineHeight = songLines[currentLineIndex].offsetHeight;
      const parentTop = parentNode.offsetTop;

      // Calculate scrollTop to center the current line in the parent container
      const scrollTop = parentTop + currentLine.offsetTop - (lineHeight / 2);

      displayLine.scrollTop = scrollTop;
    }else{
      currentLineIndex = 0;
    }
  }

  const moveToNextLine = ()=>{
    if (currentLineIndex < songLines.length -2){
      currentLineIndex++;
      const message = songLines[currentLineIndex].innerText;
      sendMessage(channel, message, "song");

      // get the height of the display area
      const displayLine = document.getElementById('song');

      const currentLine = songLines[currentLineIndex];
      const previousLine = songLines[currentLineIndex - 1];

      const parentNode = currentLine.parentNode;

      // change the backgroundColor of the current verse
      if (currentLineIndex !== 0){
        previousLine.classList.remove("selected");
      }
      currentLine.classList.add("selected");

      const lineHeight = songLines[currentLineIndex].offsetHeight;
      const parentTop = parentNode.offsetTop;

      const scrollTop = parentTop + currentLine.offsetTop - (lineHeight / 2);
      displayLine.scrollTop = scrollTop;
    }else{
      currentLineIndex = 0;
      const message = songLines[currentLineIndex].innerText;
      sendMessage(channel, message, "song");
      const currentLine = songLines[currentLineIndex];
      const previousLine = songLines[songLines.length - 1];
      previousLine.classList.remove("selected");
      currentLine.classList.add("selected");
    }
  
  }

  // Event listener for Previous button
  document.getElementById("prev-line").addEventListener("click", () => {
    moveToPreviousLine();
  });

  // Event listener Next button
  document.getElementById("next-line").addEventListener("click", () => {
    moveToNextLine();
  });



  document.getElementById("start-song-button").addEventListener("click", (event) => {
    let timer = parseInt(document.getElementById("song-line-duration").value, 10);

    if(timer > 0){
      if (!isSongRunning) {
        let timerValue = timer;
        const timerElement = document.getElementById("countdown-timer");
        if (timerElement) timerElement.innerText = timerValue + "s";
        
        songIntervalId = setInterval(() => {
          timerValue--;
          if (timerValue <= 0) {
            moveToNextLine();
            timerValue = parseInt(document.getElementById("song-line-duration").value, 10) || timer;
          }
          if (timerElement) timerElement.innerText = timerValue + "s";
        }, 1000);
        document.getElementById("start-song-button").value = "Stop";
        isSongRunning = true;
      } else {
        clearInterval(songIntervalId);
        document.getElementById("start-song-button").value = "Start";
        const timerElement = document.getElementById("countdown-timer");
        if (timerElement) timerElement.innerText = "0s";
        isSongRunning = false;
      }
    }

  });

  document.addEventListener("keydown", function(event) {
    let lastSavedTab = localStorage.getItem("selectedTab");
    if (event.key === "ArrowDown" && lastSavedTab === "songs") {
      moveToNextLine();
    } else if (event.key === "ArrowUp" && lastSavedTab === "songs") {
      moveToPreviousLine();
    }
  });
}


// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

let activeSongMode = null;
let songIntervalId = null;

const clearSongListeners = () => {
    document.getElementById("prev-line")?.replaceWith(document.getElementById("prev-line").cloneNode(true));
    document.getElementById("next-line")?.replaceWith(document.getElementById("next-line").cloneNode(true));
    document.getElementById("start-song-button")?.replaceWith(document.getElementById("start-song-button").cloneNode(true));

    if (songIntervalId) {
        clearInterval(songIntervalId);
        songIntervalId = null;
    }
    const timerElement = document.getElementById("countdown-timer");
    if (timerElement) {
        timerElement.innerText = "0s";
    }
};

const initializeSongDisplayMode = () => {
    const songElements = document.getElementById("song-display");
    const displayLineByLine = document.getElementById("obs-bible-display-song-line-by-line");

    if (!songElements || !displayLineByLine || songElements.children.length === 0) {
        return;
    }

    clearSongListeners();

    if (displayLineByLine.checked === true) {
        activeSongMode = "line-by-line";
        displaySongLineByLine();
    } else {
        activeSongMode = "verse-by-verse";
        displaySongVerseByVerse();
    }
};

const displaySong = () => {
    initializeSongDisplayMode();
};

document.getElementById("obs-bible-display-song-line-by-line")?.addEventListener("change", () => {
    initializeSongDisplayMode();
});

// Event delegation for song display clicks
document.addEventListener("DOMContentLoaded", () => {
    const songDisplayContainer = document.getElementById("song-display");
    if (songDisplayContainer) {
        songDisplayContainer.addEventListener("click", (event) => {
            const displayLineByLine = document.getElementById("obs-bible-display-song-line-by-line");
            const isLineByLine = displayLineByLine && displayLineByLine.checked === true;

            if (isLineByLine) {
                const targetLine = event.target.closest("p");
                if (!targetLine || !songDisplayContainer.contains(targetLine)) return;

                const allLines = Array.from(songDisplayContainer.querySelectorAll("p"));
                allLines.forEach(l => l.classList.remove("selected"));
                targetLine.classList.add("selected");

                const message = processMessage(targetLine.innerHTML);
                sendMessage(channel, message, "song");
            } else {
                const targetVerse = event.target.closest("div.verse, div.chorus, div");
                if (!targetVerse || targetVerse.id === "song-display" || !songDisplayContainer.contains(targetVerse)) return;

                const allVerses = Array.from(songDisplayContainer.children).filter(child => child.tagName === "DIV");
                allVerses.forEach(v => v.classList.remove("selected"));
                targetVerse.classList.add("selected");

                const message = processMessage(targetVerse.innerHTML);
                sendMessage(channel, message, "song");
            }
        });
    }
    displaySong();
});

// Initialize song display immediately if DOM is already ready
if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(displaySong, 100);
}



// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

function displayBible() {
  let bibleVerseDiv = document.getElementById("bible-verse");
  let pElements = bibleVerseDiv.querySelectorAll("p.bible-verse");
  let bibleVerses = Array.from(pElements);

  bibleVerses.forEach((verse, index) => {
    verse.addEventListener("click", (event) => {
      const clickedVerse = event.target.closest("p.bible-verse");
      if (clickedVerse !== verse) return;

      currentVerseIndex = index;
      const message = getBibleVerseOutputMessage(verse);
      sendMessage(channel, message, "bible", verse.dataset.ari);
      verse.classList.add("selected");

      historyOfBibleVerse.push({name: verse.id, ari: verse.dataset.ari, verse: message});
      historyOfText.push(message);

      const maxHistorySize = 20;
      if (historyOfBibleVerse.length > maxHistorySize) {
        historyOfBibleVerse.shift();
      }

      // Set background color of all verses to #222222
      bibleVerses.forEach((v, i) => {
        if (i !== index) {
          v.classList.remove("selected");
        }
      });

    });
  });
}


  // Event listener for Previous button
  document.getElementById("prev-verse").addEventListener("click", (event) => {
    moveToPreviousVerse(event);
  });

  // Event listener for Next button
  document.getElementById("next-verse").addEventListener("click", (event) => {
    moveToNextVerse(event);
  });

function moveToNextVerse(event){
  let bibleVerseDiv = document.getElementById("bible-verse");
  let pElements = bibleVerseDiv.querySelectorAll("p");
  let bibleVerses = Array.from(pElements);

  if(currentVerseIndex < bibleVerses.length - 1){
    currentVerseIndex++;
    const currentVerse = bibleVerses[currentVerseIndex];
    const message = getBibleVerseOutputMessage(currentVerse);
    sendMessage(channel, message, "bible", currentVerse.dataset.ari);

    const displayVerse = document.getElementById('bible');
    const previousVerse = bibleVerses[currentVerseIndex - 1];

    // change the backgroundColor of the current verse
    if(currentVerseIndex !== 0){
      previousVerse.classList.remove("selected");
    }
    currentVerse.classList.add("selected");

    // Calculate the scroll position to ensure the selected item is visible
    const verseHeight = bibleVerses[currentVerseIndex].offsetHeight;
    const scrollTop = currentVerse.offsetTop - (verseHeight * 2); // Adjust as needed
    displayVerse.scrollTop = scrollTop;

    historyOfBibleVerse.push({name: currentVerse.id, ari: currentVerse.dataset.ari, verse: message});
    historyOfText.push(message);
    const maxHistorySize = 20;
    if (historyOfBibleVerse.length > maxHistorySize) {
      historyOfBibleVerse.shift();
    }
  }
}

function moveToPreviousVerse(event){
  let bibleVerseDiv = document.getElementById("bible-verse");
  let pElements = bibleVerseDiv.querySelectorAll("p");
  let bibleVerses = Array.from(pElements);

  if(currentVerseIndex > 0){
    currentVerseIndex--;
    const currentVerse = bibleVerses[currentVerseIndex];
    const message = getBibleVerseOutputMessage(currentVerse);
    sendMessage(channel, message, "bible", currentVerse.dataset.ari);
    const displayVerse = document.getElementById('bible');
    const nextVerse = bibleVerses[currentVerseIndex + 1];

    // change the backgroundColor of the current verse
    nextVerse.classList.remove("selected");
    currentVerse.classList.add("selected");

    // Calculate the scroll position to ensure the selected item is visible
    const verseHeight = bibleVerses[currentVerseIndex].offsetHeight;
    const scrollTop = currentVerse.offsetTop - (verseHeight * 2); // Adjust as needed
    displayVerse.scrollTop = scrollTop;

    historyOfBibleVerse.push({name: currentVerse.id, ari: currentVerse.dataset.ari, verse: message});
    historyOfText.push(message);
    const maxHistorySize = 20;
    if (historyOfBibleVerse.length > maxHistorySize) {
      historyOfBibleVerse.shift();
    }
  }
}

document.addEventListener("keydown", function(event) {
  let lastSavedTab = localStorage.getItem("selectedTab");
  if (event.key === "ArrowRight" && lastSavedTab === "bibleText") {
    moveToNextVerse(event);
  } else if (event.key === "ArrowLeft" && lastSavedTab === "bibleText") {
    moveToPreviousVerse(event);
  }
});


btnHistory.addEventListener("click", function () {
  bblVerseDiv.innerHTML = "";
  historyOfBibleVerse.forEach(entry => {
    const pElement = document.createElement('p');
    pElement.classList.add("verse", "bible-verse");
    pElement.id = entry.name;
    if (entry.ari) pElement.dataset.ari = entry.ari;
    pElement.innerHTML = entry.verse;
    bblVerseDiv.appendChild(pElement);
  });
  displayBible();
});


btnCopy.addEventListener("click", function () {
    let textToCopy;
    textToCopy = historyOfText.join("\n");

    // Remove HTML tags using a regular expression
    textToCopy = textToCopy.replace(/<\/?[^>]+>/gi, '');

    let textarea = document.getElementById("messageInput");
    textarea.value = textToCopy;
});


btnCopy.addEventListener("dblclick", function () {
  historyOfText = []
});

displayBible();
document.addEventListener('keyup', doc_keyUp, false);
document.addEventListener('keyup', doc_spaceBarUp, false);











document.addEventListener("click", function(event) {
    // Get the element that was clicked
    const clickedElement = event.target;
});
