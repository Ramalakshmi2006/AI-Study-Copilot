let currentSessionId = null;

let chatSessions =
    JSON.parse(
        localStorage.getItem(
            "chatSessions"
        )
    ) || [];


let currentQuiz = [];
let currentQuestion = 0;
let score = 0;

async function register() {

    const name =
        document.getElementById("username").value;

    const email =
        document.getElementById("email").value;

    const password =
        document.getElementById("password").value;

    const response = await fetch(
        "http://127.0.0.1:8000/register",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        }
    );

    const data = await response.json();

    alert(data.message);

    window.location.href = "login.html";
}

async function login() {

    const email =
        document.getElementById("loginEmail").value;

    const password =
        document.getElementById("loginPassword").value;

    const response = await fetch(
        "http://127.0.0.1:8000/login",
        {
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                email,
                password
            })
        }
    );

    const data = await response.json();

    localStorage.setItem(
    "token",
    data.access_token
);

localStorage.setItem(
    "username",
    email
);

window.location.href =
    "index.html";
}
const toggleBtn =
document.getElementById("toggleBtn");

if(toggleBtn){

    toggleBtn.addEventListener(
        "click",
        () => {

            document
            .getElementById("sidebar")
            .classList
            .toggle("hidden");

        }
    );

}
function logout(){

    localStorage.removeItem(
        "token"
    );

    localStorage.removeItem(
        "username"
    );

    window.location.href =
        "login.html";
}

window.onload = () => {

    const username =
        localStorage.getItem(
            "username"
        );

    const userElement =
        document.getElementById(
            "username-display"
        );

    if(userElement && username){

        userElement.innerText =
            username;
    }

    renderHistory();

};
async function uploadPDF() {

    const file =
        document.getElementById(
            "pdfFile"
        ).files[0];

    if(!file){
        return;
    }

    const formData =
        new FormData();

    formData.append(
        "file",
        file
    );

    const response =
        await fetch(
            "http://127.0.0.1:8000/upload-pdf",
            {
                method:"POST",
                body:formData
            }
        );

    const data =
        await response.json();

    alert(
        "PDF Uploaded Successfully"
    );

    addPDFToSidebar(
        file.name
    );
}
function addPDFToSidebar(
    fileName
){

    const container =
        document.getElementById(
            "pdf-list-container"
        );

    if(
        container.innerHTML.includes(
            "No PDFs Uploaded"
        )
    ){
        container.innerHTML = "";
    }

    const pdf =
        document.createElement(
            "div"
        );

    pdf.className =
        "pdf-item";

    pdf.innerHTML =
        "📄 " + fileName;

    container.appendChild(
        pdf
    );
}
async function sendMessage() {

    const input =
        document.getElementById(
            "question"
        );

    const question =
        input.value.trim();

    if(!question){
        return;
    }

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    const welcome =
        document.querySelector(
            ".welcome"
        );

    if(welcome){
        welcome.remove();
    }

    const userMessage =
        document.createElement(
            "div"
        );

    userMessage.className =
        "user-message";

    userMessage.innerText =
        question;

    chatBox.appendChild(
        userMessage
    );

    chatBox.scrollTop =
        chatBox.scrollHeight;

    input.value = "";

    const aiMessage =
        document.createElement(
            "div"
        );

    aiMessage.className =
        "ai-message";

    aiMessage.innerText = "Thinking";

    let dots = 0;

    const loadingAnimation =
    setInterval(() => {

        dots++;

        aiMessage.innerText =
            "Thinking" +
            ".".repeat(dots % 4);

    }, 500);

    chatBox.appendChild(
        aiMessage
    );
    try{

        const response =
            await fetch(
                `http://127.0.0.1:8000/chat?question=${encodeURIComponent(question)}`
            );

        const data =
            await response.json();

            clearInterval(
            loadingAnimation
        );

          aiMessage.innerText =
            data.answer;

    }
    catch(error){

            clearInterval(
            loadingAnimation
        );

        aiMessage.innerText =
            "Failed to get response.";

        console.error(error);
    }

    chatBox.scrollTop =
        chatBox.scrollHeight;
}
const questionInput =
document.getElementById("question");

if(questionInput){

    questionInput.addEventListener(
        "keydown",
        function(event){

            // Enter = Send
            if(
                event.key === "Enter" &&
                !event.shiftKey
            ){

                event.preventDefault();

                sendMessage();
            }

            // Shift + Enter = New Line
            // Works automatically in textarea
        }
    );

}
if(questionInput){

    questionInput.addEventListener(
        "input",
        function(){

            this.style.height =
                "auto";

            this.style.height =
                this.scrollHeight + "px";
        }
    );

}
function newChat(){

    console.log("NEW CHAT CLICKED");

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    chatBox.innerHTML = `

    <div class="welcome">

        <h1>
            What's on your mind today?
        </h1>

        <p>
            Upload a PDF and start learning smarter.
        </p>

    </div>

    `;

    createNewSession();
}
async function generateSummary(){

    const welcome =
        document.querySelector(".welcome");

    if(welcome){
        welcome.remove();
    }

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    const loadingDiv =
        document.createElement(
            "div"
        );

    loadingDiv.className =
        "loading-container";

    loadingDiv.id =
        "summary-loader";

    loadingDiv.innerHTML =
        `<div class="loader"></div>`;

    chatBox.appendChild(
        loadingDiv
    );

    const response =
        await fetch(
            "http://127.0.0.1:8000/summary"
        );

    const data =
        await response.json();

    document
        .getElementById(
            "summary-loader"
        )
        ?.remove();

    if(data.error){

        showAIError(
            data.error
        );

        return;
    }

    const msg =
        document.createElement(
            "div"
        );

    msg.className =
        "summary-box";

    msg.innerText =
        data.summary;

    chatBox.innerHTML = "";

    chatBox.appendChild(
        msg
    );

    chatBox.scrollTop =
        chatBox.scrollHeight;
}
async function generateFlashcards(){

    const welcome =
        document.querySelector(".welcome");

    if(welcome){
        welcome.remove();
    }

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    const loadingDiv =
        document.createElement(
            "div"
        );

    loadingDiv.className =
        "loading-container";

    loadingDiv.id =
        "flashcard-loader";

    loadingDiv.innerHTML =
        `<div class="loader"></div>`;

    chatBox.appendChild(
        loadingDiv
    );

    const response =
        await fetch(
            "http://127.0.0.1:8000/flashcards"
        );

    const data =
        await response.json();

    document
        .getElementById(
            "flashcard-loader"
        )
        ?.remove();

    if(data.error){

        showAIError(
            data.error
        );

        return;
    }

    const msg =
        document.createElement(
            "div"
        );

    msg.className =
        "flashcard-box";

    msg.innerText =
        data.flashcards;

    chatBox.innerHTML = "";

    chatBox.appendChild(
        msg
    );

    chatBox.scrollTop =
        chatBox.scrollHeight;
}
async function generateQuiz(){

    const welcome =
        document.querySelector(
            ".welcome"
        );

    if(welcome){
        welcome.remove();
    }

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    const loadingDiv =
        document.createElement(
            "div"
        );

    loadingDiv.className =
        "loading-container";

    loadingDiv.id =
        "quiz-loader";

    loadingDiv.innerHTML =
        `<div class="loader"></div>`;

    chatBox.appendChild(
        loadingDiv
    );

    const response =
        await fetch(
            "http://127.0.0.1:8000/generate-quiz"
        );

    const data =
    await response.json();

const loader =
    document.getElementById(
        "quiz-loader"
    );

if(loader){
    loader.remove();
}

if(data.error){

    const errorBox =
        document.createElement(
            "div"
        );

    errorBox.className =
        "warning-box";

    errorBox.innerHTML = `
        <h3>⚠️ AI Service Busy</h3>
        <br>
        ${data.error}
    `;

    chatBox.appendChild(
        errorBox
    );

    return;
}

currentQuiz = data;

currentQuestion = 0;

score = 0;

showQuestion();
}
function showQuestion(){

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    chatBox.innerHTML = "";

    const q =
        currentQuiz[currentQuestion];

    let html = `
    <div class="quiz-card">

    <h3>
    Question ${currentQuestion+1}
    /
    ${currentQuiz.length}
    </h3>

    <p>${q.question}</p>
    `;

    q.options.forEach(option=>{

        html += `
        <label>

        <input
        type="radio"
        name="quizOption"
        value="${option}"
        >

        ${option}

        </label>

        <br><br>
        `;
    });

    html += `
    <button
    onclick="submitAnswer()"
    class="quiz-submit">

    Submit

    </button>

    </div>
    `;

    chatBox.innerHTML = html;
}
function submitAnswer(){

    const selected =
        document.querySelector(
            'input[name="quizOption"]:checked'
        );

    if(!selected){

        alert(
            "Select an answer"
        );

        return;
    }

    const answer =
        selected.value;

    const q =
        currentQuiz[currentQuestion];

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    let correct =
        answer === q.answer;

    if(correct){
        score++;
    }

    chatBox.innerHTML += `

<div class="${
    correct
    ?
    'correct-box'
    :
    'wrong-box'
}">

    <h3>
        ${
            correct
            ?
            '✅ Correct!'
            :
            '❌ Incorrect!'
        }
    </h3>

    <br>

    <b>Correct Answer:</b>
    ${q.answer}

    <br><br>

    ${q.explanation}

    <br><br>

    <div class="next-container">

        <button
            class="next-btn"
            onclick="nextQuestion()"
        >
            Next →
        </button>

    </div>

</div>
`;
}
function nextQuestion(){

    currentQuestion++;

    if(
        currentQuestion >=
        currentQuiz.length
    ){

        document
        .getElementById(
            "chat-box"
        )
        .innerHTML = `

        <div class="result-box">

        🎉 Quiz Complete

        <br><br>

        Score:
        ${score}
        /
        ${currentQuiz.length}

        </div>

        `;

        return;
    }

    showQuestion();
}
async function generateNotes(){

    const welcome =
        document.querySelector(
            ".welcome"
        );

    if(welcome){
        welcome.remove();
    }

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    const loadingDiv =
        document.createElement(
            "div"
        );

    loadingDiv.className =
        "loading-container";

    loadingDiv.id =
        "notes-loader";

    loadingDiv.innerHTML =
        `<div class="loader"></div>`;

    chatBox.appendChild(
        loadingDiv
    );

    const response =
        await fetch(
            "http://127.0.0.1:8000/notes"
        );

    const data =
        await response.json();

    document
        .getElementById(
            "notes-loader"
        )
        ?.remove();

    if(data.error){

        showAIError(
            data.error
        );

        return;
    }

    const msg =
        document.createElement(
            "div"
        );

    msg.className =
        "notes-box";

    msg.innerHTML =
        "<h3>📝 Study Notes</h3><br>" +
        data.notes;

    chatBox.innerHTML = "";

    chatBox.appendChild(
        msg
    );

    chatBox.scrollTop =
        chatBox.scrollHeight;
}
function showAIError(message){

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    chatBox.innerHTML = "";

    const errorBox =
        document.createElement(
            "div"
        );

    errorBox.className =
        "warning-box";

    errorBox.innerHTML = `
        <h3>⚠️ AI Service Busy</h3>
        <br>
        ${message}
    `;

    chatBox.appendChild(
        errorBox
    );
}

function createNewSession(){

    currentSessionId =
        Date.now();

    chatSessions.push({

        id: currentSessionId,

        title:
        "New Chat",

        messages: []

    });

    localStorage.setItem(
        "chatSessions",
        JSON.stringify(
            chatSessions
        )
    );

    renderHistory();
}

function renderHistory(){

    const historyList =
        document.getElementById(
            "chat-history-list"
        );

    historyList.innerHTML = "";

    chatSessions.forEach(session => {

        const item =
            document.createElement(
                "div"
            );

        item.className =
            "history-item";

        item.innerText =
            session.title;

        item.onclick = () =>
            loadSession(
                session.id
            );

        historyList.appendChild(
            item
        );

    });

}
function loadSession(id){

    const session =
        chatSessions.find(
            s => s.id === id
        );

    if(!session){
        return;
    }

    currentSessionId =
        id;

    const chatBox =
        document.getElementById(
            "chat-box"
        );

    chatBox.innerHTML = "";

}