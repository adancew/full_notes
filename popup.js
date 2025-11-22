/* global saveCollectedText, uuidv4, preventWindowDragAndDrop */
// the comment above is for linters to avoid "undefined variable" errors
// saveCollectedText is defined in utils/note-store.js

"use strict";

const DEFAULT_COLLECTION_NAME = "default"

class Popup {

  constructor(popupContainer) {
    
    this.popupContainer = popupContainer;

    this.MAX_COLLECTION_NAME_LENGTH = 30;

    this.state = { // don't mistake for react state
      collectedText: [], // a list of pairs: { uuid, textContent }
      lastMessage: undefined,
    };

    // set default collection name
    this.collectionNameValue = DEFAULT_COLLECTION_NAME

    // change context from popup to the instance
    this.onClick = this.onClick.bind(this); 

    this.popupContainer.querySelector("button.save-collection").onclick = this.onClick;
  }

  get collectionNameValue() {
    return this.popupContainer.querySelector("input.collection-name").value;
  }

  set collectionNameValue(value) {
    return (this.popupContainer.querySelector("input.collection-name").value = value);
  }

  setState(state) {
    this.state = Object.assign(this.state, state);
    this.render();
  }

  // when saving a new note
  onClick() {
    
    if (!this.collectionNameValue) {
      this.setState({
        lastMessage: { text: "The collection name is mandatory.", type: "error" },
      });

      setTimeout(() => this.setState({ lastMessage: undefined }), 2000);
      return;
    }

    if (this.collectionNameValue.length > this.MAX_COLLECTION_NAME_LENGTH) {
      this.setState({
        lastMessage: { 
          text: "The collection name is too long! (max. " + this.MAX_COLLECTION_NAME_LENGTH + ")", 
          type: "error" },
      });

      setTimeout(() => this.setState({ lastMessage: undefined }), 2000);
      return;
    }

    saveCollectedText(this.collectionNameValue, this.state.collectedText)
      .then(() => {
        this.setState({
          lastMessage: { text: "All the collected text snippets have been saved", type: "success" },
          collectedText: [],
        });
        setTimeout(() => this.setState({ lastMessage: undefined }), 2000);
        
      })
      .catch((err) => {
        this.setState({
          lastMessage: { text: `Failed to save collected text: ${err}`, type: "error" },
        });
        setTimeout(() => this.setState({ lastMessage: undefined }), 2000);
      });
  }

  render() {
    const { collectedText, lastMessage } = this.state;

    const lastMessageEl = this.popupContainer.querySelector("p#error-message");
    if (lastMessage) {
      lastMessageEl.setAttribute("class", lastMessage.type);
      lastMessageEl.textContent = lastMessage.text;
    } else {
      lastMessageEl.setAttribute("class", "");
      lastMessageEl.textContent = "";
    }

    // clear existing list of notes
    const listUl = this.popupContainer.querySelector("ul.thumbnails");
    while (listUl.firstChild) {
      listUl.removeChild(listUl.firstChild);
    }

    // render collected text snippets
    collectedText.forEach(({ uuid, textContent }) => {
      const li = document.createElement("li");
      li.setAttribute("id", uuid);
      li.textContent = textContent;
      listUl.appendChild(li);
    });


  }
}

const popup = new Popup(document.getElementById("app"));
preventWindowDragAndDrop();

browser.runtime.onMessage.addListener(async (msg) => {
  if (msg.type === "new-collected-text") {
    let collectedText = popup.state.collectedText || [];
    collectedText.push({
      textContent: msg.text,
      uuid: uuidv4(),
    });
    popup.setState({ collectedText });
    return true;
  }
});


browser.runtime
  .sendMessage({ type: "get-pending-collected-text" })
  .then(async (res) => {
    let collectedText = popup.state.collectedText || "";
 
    collectedText.push({
      textContent: res,
      uuid: uuidv4(),
    });
    popup.setState({ collectedText });
    
  });
