import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  let disposable = vscode.commands.registerCommand('codegenie.generateCode', () => {
    const activeEditor = vscode.window.activeTextEditor;
    const fileName = activeEditor?.document.fileName || '';
    const fileExtension = fileName.split('.').pop()?.toLowerCase();
    const isUntitled = activeEditor?.document.isUntitled ?? false;

    let detectedLanguage: string | null = null;
    switch (fileExtension) {
      case 'py': detectedLanguage = 'python'; break;
      case 'js': detectedLanguage = 'javascript'; break;
      case 'java': detectedLanguage = 'java'; break;
      case 'cpp':
      case 'cc':
      case 'cxx': detectedLanguage='cpp';break;
      case 'c': detectedLanguage = 'c'; break;
      case 'html': detectedLanguage = 'html'; break;
      default: detectedLanguage = null;
    }
 
    const panel = vscode.window.createWebviewPanel(
      'codeGenie',
      'CodeGenie 💡✨',
      vscode.ViewColumn.Beside,
      { enableScripts: true, retainContextWhenHidden: true }
    );

    panel.webview.html = getWebviewContent(detectedLanguage, isUntitled);

    panel.webview.onDidReceiveMessage(async (message) => {
      if (message.command === 'openInfo') {
        panel.webview.postMessage({ type: 'showInfo' });
      }
      if (message.command === 'backToMain') {
        panel.webview.postMessage({ type: 'showMain' });
}

if (message.command === 'triggerInfoPage') {
  vscode.commands.executeCommand('codegenie.showInfoPage');
}

      if (message.command === 'generateCode') {
        const promptText = message.prompt;
        const language = message.language || detectedLanguage;

        if (!language) {
          panel.webview.postMessage({ type: "codeGenerated", value: "⚠ Please select a language." });
          return;
        }

        try {
  const response = await fetch("https://3c539433d73c.ngrok-free.app/generate-stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: promptText, language })
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder("utf-8");
  let fullText = "";

  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;

      panel.webview.postMessage({ type: "partialCode", value: fullText });
    }

    panel.webview.postMessage({ type: "codeGenerated", value: fullText });

    const editor = vscode.window.activeTextEditor;
    if (editor && fullText.trim()) {
      editor.edit((editBuilder) => {
        editBuilder.insert(editor.selection.active, fullText);
      });
    }
  }
} catch (error) {
  panel.webview.postMessage({ type: "codeGenerated", value: "❌ Error generating code. Check backend." });
  vscode.window.showErrorMessage("CodeGenie: Backend error. Check console.");
}

      }
    });
  });
  let infoDisposable = vscode.commands.registerCommand('codegenie.showInfoPage', () => {
  const infoPanel = vscode.window.createWebviewPanel(
    'codeGenieInfo',
    'About CodeGenie ℹ️',
    vscode.ViewColumn.One,
    { enableScripts: true }
  );

  infoPanel.webview.html = `<!DOCTYPE html> `;
});
context.subscriptions.push(infoDisposable);

  context.subscriptions.push(disposable);
}

function getWebviewContent(detectedLanguage: string | null, isUntitled: boolean): string {
  const prismLang = detectedLanguage || 'python';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>CodeGenie</title>
  <link href="https://cdn.jsdelivr.net/npm/prismjs@1.29.0/themes/prism-tomorrow.css" rel="stylesheet" />

  <script src="https://cdn.jsdelivr.net/npm/prismjs@1.29.0/prism.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/prismjs@1.29.0/plugins/autoloader/prism-autoloader.min.js"></script>
<script>
    Prism.plugins.autoloader.languages_path = 'https://cdn.jsdelivr.net/npm/prismjs@1.29.0/components/';
</script>

  <style>
  body {
    font-family: 'Segoe UI', Tahoma, sans-serif;
    margin: 0;
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: rgb(8, 9, 10);
  }

  h1 {
    color: rgb(63, 21, 250);
    padding: 10px 20px;
    margin: 0;
    background: #1F2937;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .main-container {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  .sidebar {
    width: 200px;
    background: rgb(228, 231, 236);
    color: rgb(5, 6, 7);
    border-right: 1px solid #374151;
    padding: 10px;
  }

  .sidebar h3 {
    color: rgb(4, 4, 5);
    margin-bottom: 10px;
  }
    .sidebar li {
    padding: 6px;
    cursor: pointer;
    border-radius: 4px;
    transition: background 0.2s ease;
  }

  .sidebar li:hover {
    background: #374151; /* Darker on hover */
  }


  .chat-item {
  position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    margin-bottom: 5px;
    padding: 6px;
    border-radius: 4px;
    cursor: pointer;
  }

  .chat-item:hover {
    background-color: #cfd8dc;
  }

  .chat-name {
    flex: 1;
  }

  .menu-btn {
    cursor: pointer;
    padding: 0 6px;
    font-weight: bold;
  }

  .chat-options {
    position: absolute;
    top: 24px;
    right: 10px;
    background: white;
    border: 1px solid #ccc;
    border-radius: 4px;
    z-index: 100;
    display: none;
  }

  .chat-options .option {
    padding: 6px 12px;
    cursor: pointer;
    white-space: nowrap;
  }

  .chat-options .option:hover {
    background-color: #f0f0f0;
  }

  .chat-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 10px;
    overflow-y: auto;
    background: #F9FAFB;
  }

  .chat-entry {
    background: #FFFFFF;
    border-radius: 8px;
    padding: 12px;
    margin-bottom: 12px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  }


  .chat-entry.user {
    border-left: 4px solid #3B82F6;
    background: #ffffff;
    color: #000000;
  }
.chat-entry.user strong{
color: #000000;
}
  .chat-entry.genie {
    border-left: 4px solid #8B5CF6;
    background: #000000;
    color: #ffffff;
  }
  .chat-entry.genie strong {
  color: #ffffff;
  }

  .bottom-bar {
    display: flex;
    padding: 10px;
    background: #E5E7EB;
    border-top: 1px solid #D1D5DB;
  }

  .bottom-bar input {
    flex: 1;
    padding: 10px;
    font-size: 14px;
    background: #FFFFFF;
    border: 1px solid #D1D5DB;
    border-radius: 6px 0 0 6px;
    color: #111827;
  }

  .bottom-bar button {
    background: #3B82F6;
    color: white;
    border: none;
    padding: 0 20px;
    font-size: 18px;
    border-radius: 0 6px 6px 0;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .bottom-bar button:hover {
    background: #2563EB;
  }

  button {
    border: none;
    border-radius: 6px;
    padding: 6px 12px;
    cursor: pointer;
    font-weight: 500;
  }

  button#infoBtn {
    background: #10B981;
    color: #ffffff;
  }

  button#newChatBtn {
    background: #EF4444;
    color: #ffffff;
  }

  button#infoBtn:hover {
    background: #059669;
  }

  button#newChatBtn:hover {
    background: #DC2626;
  }
</style>

</head>
<body>
  <div id="undoMessageContainer" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000;"></div>

  <h1>
    CodeGenie 🧞‍♂✨
    <div style="display: flex; gap: 10px;">
      <button id="infoBtn" title="Info">ℹ</button>
      <script>
  document.getElementById("infoBtn").addEventListener("click", () => {
    vscode.postMessage({ command: 'openInfo' });
  });
</script>

    </div>
  </h1>

  ${isUntitled ? `
  <div id="languageBar" style="padding: 10px; background:rgb(119, 236, 236); display: flex; gap: 10px; align-items: center;">
    <label for="languageSelect"><strong>Choose Language:</strong></label>
    <select id="languageSelect" style="padding: 6px; font-size: 14px;">
      <option value="">-- Select --</option>
      <option value="python">Python</option>
      <option value="javascript">JavaScript</option>
      <option value="java">Java</option>
      <option value="cpp">C++</option>
      <option value="c">C</option>
      <option value="html">HTML</option>
    </select>
  </div>` : ''}

  <div class="main-container">
    <div class="sidebar">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3>Chats</h3>
        <button id="newChatBtn" title="New Chat">➕</button>
      </div>
      <ul id="chatHistoryList" style="list-style: none; padding-left: 0; margin-top: 10px;"></ul>
    </div>

    <div class="chat-area" id="chatContainer"></div>
  </div>

  <div class="bottom-bar">
    <textarea id="promptInput" placeholder="Type your prompt here..." rows="3" style="flex: 1; padding: 10px; font-size: 14px; background: #FFFFFF; border: 1px solid #D1D5DB; border-radius: 6px 0 0 6px; color: #111827; resize: vertical;"></textarea>
    <button id="generateBtn">➡</button>
  </div>
  <script>
  const vscode = acquireVsCodeApi();
  const chatContainer = document.getElementById('chatContainer');
  const chatHistoryList = document.getElementById('chatHistoryList');
  const promptInput = document.getElementById('promptInput');

  let chatCounter = 0;
  let currentChat = [];
  let allChats = {};

  function highlightAllCode() {
  Prism.highlightAllUnder(chatContainer);
}

  function startNewChat() {
    if (currentChat.length > 0 && currentChatName) {
      allChats[currentChatName].messages = [...currentChat];
    }

    chatCounter++;
    currentChatName = "Chat " + chatCounter;
    currentChat = [];

    chatContainer.innerHTML = '';
    const li = addToSidebar(currentChatName);
    allChats[currentChatName] = {
      messages: [],
      element: li
    };
    highlightAllCode(); // ✅ Add this line
  }
    function addToSidebar(name) {
  const li = document.createElement('li');
  li.className = 'chat-item';

  const nameSpan = document.createElement('span');
  nameSpan.className = 'chat-name';
  nameSpan.textContent = name;
  nameSpan.onclick = () => loadChat(name);

  li.appendChild(nameSpan);
  chatHistoryList.appendChild(li);

  allChats[name] = {
    messages: [],
    element: li
  };

  return li;
}

  function loadChat(name) {
    const chatData = allChats[name];
    if (!chatData) return;

    currentChat = chatData.messages || [];
    currentChatName = name;
    chatContainer.innerHTML = '';

    currentChat.forEach(pair => {
  const userDiv = document.createElement('div');
  userDiv.className = 'chat-entry user';
  userDiv.innerHTML = '<strong>You:</strong><pre><code class="language-' + (pair.language || 'plaintext') + '">' + pair.prompt + '</code></pre>';
  chatContainer.appendChild(userDiv);

  const genieDiv = document.createElement('div');
  genieDiv.className = 'chat-entry genie';
  genieDiv.innerHTML = \`
    <strong>Genie:</strong>
    <pre><code class="language-\${pair.language || 'plaintext'}">\${pair.response || ''}</code></pre>
    <div style="margin-top: 10px;">
      <button onclick="copyCode(this)" style="margin-right: 10px;">📋 Copy Code</button>
      <button onclick="downloadCode(this)">⬇ Download</button>
    </div>\`;
  chatContainer.appendChild(genieDiv);
});
highlightAllCode();
}
  function copyCode(button) {
    const pre = button.parentElement.previousElementSibling;
    const code = pre.textContent;
    navigator.clipboard.writeText(code).then(() => {
      button.innerHTML = '✅ Copied!';
      setTimeout(() => {
        button.innerHTML = '📋 Copy Code';
      }, 1500);
    });
  }

  function downloadCode(button) {
    const pre = button.parentElement.previousElementSibling;
    const code = pre.textContent;

    let language = document.getElementById('languageSelect')?.value || '${detectedLanguage}';
    let extension = 'txt';
    switch (language) {
      case 'python': extension = 'py'; break;
      case 'javascript': extension = 'js'; break;
      case 'java': extension = 'java'; break;
      case 'cpp': extension = 'cpp'; break;
      case 'c': extension = 'c'; break;
      case 'html': extension = 'html'; break;
    }

    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codegenie_output.' + extension;
    a.click();
    URL.revokeObjectURL(url);
  }

  function generateCode() {
    const prompt = promptInput.value.trim();
    if (!prompt) return;

    let language;
    const selector = document.getElementById('languageSelect');
    if (selector) {
      language = selector.value;
    } else {
      language = '${detectedLanguage}';
    }

    if (!language) {
      const responseDiv = document.createElement('div');
      responseDiv.className = 'chat-entry genie';
      responseDiv.innerHTML = '<strong>Genie:</strong><pre>⚠ Please select a language.</pre>';
      chatContainer.appendChild(responseDiv);
      return;
    }

    const userDiv = document.createElement('div');
    userDiv.className = 'chat-entry user';
    userDiv.innerHTML = '<strong>You:</strong><pre><code class="language-' + language + '">' + prompt + '</code></pre>';
    chatContainer.appendChild(userDiv);

    const responseDiv = document.createElement('div');
    responseDiv.className = 'chat-entry genie';
    responseDiv.id = 'lastResponse';
    responseDiv.innerHTML = \`
      <strong>Genie:</strong>
      <pre><code class="language-\${language}">Generating...</code></pre>
      <div style="margin-top: 10px;">
        <button onclick="copyCode(this)" style="margin-right: 10px;">📋 Copy Code</button>
        <button onclick="downloadCode(this)">⬇ Download</button>
      </div>
    \`;
    chatContainer.appendChild(responseDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    promptInput.value = '';

    vscode.postMessage({ command: 'generateCode', prompt, language });

    currentChat.push({ prompt, response: null, language });
    allChats[currentChatName].messages = [...currentChat];
    highlightAllCode();

  }

  document.getElementById("generateBtn").addEventListener("click", generateCode);
  document.getElementById("newChatBtn").addEventListener("click", startNewChat);
  document.getElementById("infoBtn").addEventListener("click", () => {
    const infoHtml = \`
      <div style="padding: 20px; color: white;">
      </div>
    \`;
    chatContainer.innerHTML = infoHtml;
    Prism.highlightAll();  // ✅ Add this line here
  });

  window.onclick = () => {
    document.querySelectorAll('.chat-options').forEach(m => m.style.display = 'none');
  };

  window.addEventListener('message', (event) => {
  const { type, value } = event.data;
    let selectedLanguage = document.getElementById('languageSelect')?.value || '${detectedLanguage}';

      if (!selectedLanguage) selectedLanguage = 'plaintext';
      
  // Handle streamed tokens
  if (type === "partialCode") {
    const last = document.getElementById('lastResponse');
    if (last) {
      const codeBlock = last.querySelector('code');
      codeBlock.textContent = value;

      
      codeBlock.className = 'language-' + selectedLanguage;

      highlightAllCode();
    }
    return;
  }

  // Handle final response
  if (type === "codeGenerated") {
    const last = document.getElementById('lastResponse');
    if (last) {
      const codeBlock = last.querySelector('code');
      codeBlock.textContent = value;
      codeBlock.className = 'language-' + selectedLanguage;

      last.removeAttribute('id');
      highlightAllCode();
    }

    if (currentChat.length > 0) {
      currentChat[currentChat.length - 1].response = value;
      currentChat[currentChat.length - 1].language = selectedLanguage;
    }

    chatContainer.scrollTop = chatContainer.scrollHeight;
  }
    if (type === "showInfo") {
  document.querySelector('.main-container').style.display = 'none';
  document.querySelector('.bottom-bar').style.display = 'none';
  document.getElementById('infoPage').style.display = 'block';
  const langBar = document.getElementById('languageBar');
  if (langBar) langBar.style.display = 'none';
}

if (type === "showMain") {
  document.querySelector('.main-container').style.display = 'flex';
  document.querySelector('.bottom-bar').style.display = 'flex';
  document.getElementById('infoPage').style.display = 'none';
  const langBar = document.getElementById('languageBar');
  if (langBar) langBar.style.display = 'flex';
}

});

  startNewChat();
  
</script>

<div id="infoPage" style="display: none; padding: 20px; color: black; overflow-y: auto; flex: 1;">
<head>
    <meta charset="UTF-8">
    <title>About CodeGenie</title>
    <style>
      body { 
        font-family: Arial, sans-serif; 
        padding: 20px; 
        background-color: #f4f4f4; 
        color: #333; 
      }
      h1 { color: #4F46E5; }
      h2 { color: #2563EB; }
      ul { margin-left: 20px; }
      button {
        background: #10B981;
        color: white;
        border: none;
        padding: 10px 16px;
        border-radius: 6px;
        cursor: pointer;
        margin-top: 20px;
      }
        button:hover { background: #059669; }
      a {
        color: #3B82F6;
        text-decoration: none;
      }
      a:hover {
        text-decoration: underline;
      }
    </style>
  </head>
  <h1>ℹ About CodeGenie</h1>

    <h2>🚀 What is DeepSeek Coder?</h2>
    <p><strong>DeepSeek Coder</strong> is a cutting-edge open-source AI model designed specifically for code generation tasks. It is built using advanced transformer-based architectures and trained on a vast amount of code and natural language data.</p>
    <ul>
      <li>🤖 <strong>Model Size:</strong> 1.3 Billion parameters</li>
      <li>📝 <strong>Supported Languages:</strong> Python, JavaScript, C++, Java, C, HTML, and more</li>
      <li>⚙ <strong>Features:</strong> Code Generation, Code Fixing, Fill-in-the-Middle (FIM)</li>
      <li>📄 <strong>Use Cases:</strong> Auto-completion, Code explanation, Bug fixing, Code translation</li>
    </ul>

    <p>
      🔗 Read the official research paper: 
      <a href="https://arxiv.org/pdf/2403.17181" target="_blank">DeepSeek Coder: Towards General-Purpose Code Intelligence</a>
    </p>

    <h2>✨ CodeGenie Extension Features:</h2>
    <ul>
      <li>💬 Chat-style prompt interface with interactive conversation</li>
      <li>🧠 AI code generation powered by DeepSeek Coder (1.3B)</li>
      <li>🔄 Fill-in-the-Middle (FIM) i.e we have to give the upper part and down part of the code so it fill ths middle portion </li>
      <li>⚡ Language detection based on active file extension</li>
      <li>➕ Multiple chat histories and easy switching</li>
      <li>📋 Copy and ⬇ Download generated code instantly</li>
      <li>ℹ View detailed Info Page anytime</li>
    </ul>
    <h2>🛠 Commands:</h2>
    <ul>
      <li><strong>Open CodeGenie:</strong> <code>Ctrl+Shift+P → CodeGenie: Generate Code</code></li>
      <li><strong>Start New Chat:</strong> ➕ Button in sidebar</li>
      <li><strong>Copy / Download Code:</strong> Buttons below each code block</li>
      <li><strong>View Info:</strong> ℹ Button in header</li>
      <li><strong>Example prompt for fixing an error in a code:</strong> <br>fix this code <br>def add(a, b) <br> return a+b </li>
      <li><strong>Example prompt for filling a part of code:</strong><br> fill the code<br> def greet(name): <br> msg = f"Hello, {name}" </li>
      <li><strong>Example promt for FIM :</strong> <br> FIM/fim <br> def get_greeting(name): <br> &lt;&lt;&lt;HOLE&gt;&gt;&gt; <br> return message </li>
    </ul>

    <p>Version: 1.0 | Built with 💜 by Genie</p>

    <button onclick="vscode.postMessage({ command: 'backToMain' })">🔙 Back to Code</button>
    <script>
      const vscode = acquireVsCodeApi();
    </script>
</div>

</body>
</html>`;
}