// add a context menu action for selected text
browser.contextMenus.create({
  id: "save_note",
  title: "Save as a note",
  contexts: ["selection"],
});

// used to pass data to the popup when it opens
// this is cleared when the popup requests the data
// TODO: consider replacing it with local storage
let pendingCollectedText = ""; 

// handle messages from the popup to get pending collected notes
// do it asynchronously per recommendations in mozilla docs
browser.runtime.onMessage.addListener((msg) => { // sender in popup.js
  if (msg.type === "get-pending-collected-text") {
    let text = pendingCollectedText;
    pendingCollectedText = "";
    return Promise.resolve(text);
  }
});

// Handle the context menu click events.
browser.contextMenus.onClicked.addListener(async (info) => {
  
  if (info.menuItemId !== "save_note") return;

  try { // try to send message to popup with the selected text
    await browser.runtime.sendMessage({
      type: "new-collected-text", // listener in popup.js
      text: info.selectionText,
    });
  } catch (err) { // handle the case where the popup is not open
    if (err.message.includes("Could not establish connection. Receiving end does not exist.")) {
      // save the text content and open a popup.
      pendingCollectedText = info.selectionText;
      try {
        await browser.windows.create({
          type: "popup",
          url: "/popup.html",
          top: 0,
          left: 0,
          width: 400,
          height: 600,
        });
      } catch (err) {
        console.error(err);
      }
      return;
    }

    console.error(err);
  }
});


// go to new tab with all the notes when the browser action is clicked
browser.browserAction.onClicked.addListener(() => {
  browser.tabs.create({ url: "/navigate-collection.html" });
});
