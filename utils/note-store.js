/* global IDBFiles */
/* exported saveCollectedText, loadStoredTexts, removeStoredTexts */

"use strict";

async function saveCollectedText(collectionName, collectedText) {
  const storedTexts = await IDBFiles.getFileStorage({ name: "stored-texts" });
  const collections = await IDBFiles.getFileStorage({ name: "collections" });

  // we don't expect collections to be many, so we can load them all
  // collections are unique by name
  const existingCollections = await collections.list();
  if (!existingCollections.includes(collectionName)) {
    const blob = new Blob([collectionName], { type: "text/plain" });
    await collections.put(collectionName, blob);
  }

  for (const item of collectedText) {
    // Save text as a blob
    const textBlob = new Blob([item.textContent], { type: "text/plain" });
    await storedTexts.put(collectionName+'/'+item.uuid, textBlob);
  }

}

// load stored texts, optionally filtered by collection name
async function loadStoredTexts(filter) {
  
  const textStore = await IDBFiles.getFileStorage({ name: "stored-texts" });

  const listOptions = filter ? { startsWith: filter+'/' } : undefined;
  const textList = await textStore.list(listOptions);

  const storedTexts = [];

  for (const storedName of textList) {
    const blob = await textStore.get(storedName);
    const textContent = await blob.text();

    storedTexts.push({ storedName, textContent });
  }

  return storedTexts;
  
}

// load names of stored collections
async function loadStoredCollections() {
  
  const collectionStore = await IDBFiles.getFileStorage({ name: "collections" });
  const collectionList = await collectionStore.list();
  const storedCollections = [];

  for (const storedName of collectionList) {
    const blob = await collectionStore.get(storedName);
    const textContent = await blob.text();
    storedCollections.push({ storedName, textContent });
  }
  return storedCollections;
  
}

async function removeStoredTexts(storedTexts) {
  const textStore = await IDBFiles.getFileStorage({ name: "stored-texts" });

  for (const storedText of storedTexts) {
    await textStore.remove(storedText.storedName);
  }

  // remove any empty collections
  const collections = await loadStoredCollections();
  const textList = await textStore.list();
  const collectionStore = await IDBFiles.getFileStorage({ name: "collections" });
  for (const collection of collections) {
    const hasItems = textList.filter((st) => st.startsWith(collection.storedName + '/'));

    if (hasItems.length == 0) {
      await collectionStore.remove(collection.storedName);
    }
  }
  
}
