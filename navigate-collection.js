/* global loadStoredTexts, loadStoredCollections, removeStoredTexts */

"use strict";

class NavigateCollectionUI {
  constructor(containerEl) {
    this.containerEl = containerEl;

    this.state = {
      storedTexts: [],
      storedCollections: [],
    };

    this.currentCollection = "";

    this.onTextFilterUpdated = this.onTextFilterUpdated.bind(this);
    this.onCollectionFilterUpdated = this.onCollectionFilterUpdated.bind(this);
    this.onReload = () => {
      this.onCollectionFilterUpdated();
      this.onTextFilterUpdated();
    };
    this.onDelete = this.onDelete.bind(this);

    
    this.containerEl.querySelector("button.reload-texts").onclick = this.onReload;
    this.containerEl.querySelector("button.delete-texts").onclick = this.onDelete;
    this.containerEl.querySelector("input.text-filter").onchange = this.onTextFilterUpdated;

    // Load the stored text snippets once the component has been rendered in the page.
    this.onTextFilterUpdated();
    this.onCollectionFilterUpdated();
    // load stored collections
    this.updateCollectionState();

  }

  get textFilterValue() {
    return this.containerEl.querySelector("input.text-filter").value;
  }

  set textFilterValue(value) {
    return (this.containerEl.querySelector("input.text-filter").value = value);
  }


  setState(state) {
    this.state = Object.assign(this.state, state);
    this.render();
  }

  componentDidMount() {
    this.onCollectionFilterUpdated();
    this.onTextFilterUpdated();
  }

  async updateCollectionState() {
    const storedCollections = await loadStoredCollections();
    this.state.storedCollections = storedCollections.sort((a, b) => a.storedName.localeCompare(b.storedName));
  }

  // filters within the current collection
  onTextFilterUpdated(){
    loadStoredTexts(this.currentCollection)
      .then((storedTexts) => {
        const filterValue = this.textFilterValue.toLowerCase();
        const filteredTexts = storedTexts.filter(({storedName, textContent}) => {
          return textContent.toLowerCase().includes(filterValue);
        });
        this.setState({ 
          storedTexts: filteredTexts, 
          storedCollections: this.state.storedCollections }); 
      })
      .catch(console.error);
  }

  // loads texts for the selected collection
  onCollectionFilterUpdated() {
    this.updateCollectionState();

    loadStoredTexts(this.currentCollection)
      .then((storedTexts) => {
        this.setState({ 
          storedTexts: storedTexts, 
          storedCollections: this.state.storedCollections }); 
      })
      .catch(console.error);
  }

  onDelete() {
    const storedTexts = this.state.storedTexts;
    removeStoredTexts(storedTexts).catch(console.error);

    this.state.storedTexts = [];
    
    this.updateCollectionState(); 
    this.onTextFilterUpdated();
    this.onCollectionFilterUpdated();
    this.render();

  }

  openTab(storedName, textContent) {
        
        const newTab = window.open("", "_blank");

        const body = newTab.document.createElement("body");
        const header = newTab.document.createElement("h2");
        const subtitle = newTab.document.createElement("h3");

        subtitle.innerText = "full content: ";
        header.innerText = "collection: " + storedName.substring(0, storedName.indexOf('/'));;
        const container = newTab.document.createElement("div");
        container.innerHTML = textContent;
        
        body.appendChild(header);
        body.appendChild(subtitle);
        body.appendChild(container);
        newTab.document.documentElement.appendChild(body);
        newTab.document.close();
  }

  render() {
    const storedTexts = this.state.storedTexts;
    const storedCollections = [{storedName: "", textContent: "all collections"}].concat(this.state.storedCollections);

    // populate the list of stored texts
    const listUl = this.containerEl.querySelector("ul.notes");
    while (listUl.firstChild) {
      listUl.removeChild(listUl.firstChild);
    }

    storedTexts.forEach(({ storedName, textContent }) => {
      const li = document.createElement("div");
      const p = document.createElement("p");
      li.setAttribute("id", storedName);
      p.innerText = textContent;
      li.appendChild(p);
      li.onclick = () => {
        this.openTab(storedName, textContent);
      }
      listUl.appendChild(li);
    });

    // populate list of collections
    const collectionDiv = this.containerEl.querySelector("div.btnContainer");
    while (collectionDiv.firstChild) {
      collectionDiv.removeChild(collectionDiv.firstChild);
    }
   
    storedCollections.forEach(({ storedName, textContent }) => {
      const li = document.createElement("div");
      const p = document.createElement("p");
      li.setAttribute("id", storedName);
      li.classList.add("collectionItem");
      p.innerText = textContent;

      const onClickedText = () => {
        this.currentCollection = storedName;
        this.textFilterValue = "";
        this.onCollectionFilterUpdated();
        this.onTextFilterUpdated();
      };

      if (this.currentCollection === storedName) {
        li.classList.add("selectedCollection");
      }

      li.onclick = onClickedText;
      li.appendChild(p);
      collectionDiv.appendChild(li);
  
    });

  }
}

const navigateCollectionUI = new NavigateCollectionUI(document.getElementById("app"));
