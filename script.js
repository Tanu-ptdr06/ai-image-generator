const themeToggle = document.querySelector(".theme-toggle");
const promptform = document.querySelector(".prompt-form");
const promptInput = document.querySelector(".prompt-input");
const promptBtn = document.querySelector(".prompt-btn");
//const countSelect = document.querySelector("count-select");
const ratioSelect = document.getElementById("ratio-select");

const gridGallery = document.querySelector(".gallery-grid");
const modelSelect = document.getElementById("model-select");
const countSelect = document.getElementById("count-select");


//const API_KEY = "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";
//const API_URL = "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2";
//const API_URL = "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2";
//const API_URL = "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2";


const HF_TOKEN = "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";

const examplePrompts=[
  "A magic forest with glowing plants and fairy homes among giant mushrooms",
  "An old steampunk airship floating through golden clouds at sunset",
  "A future Mars colony with glass domes and gardens against red mountains",
  "A dragon sleeping on gold coins in a crystal cave",
  "An underwater kingdom with merpeople and glowing coral building",
  "A floating island with waterfalls pouring into clouds below",
  "A wotch's cottage in fall with magic herbs in the garden",
  "A robot painting in a sunny studio with art supplies around it",
  "A magical library with floating glowing books and spiral staircases",
  "A japanese shrine during cherry blossom season with lanters and misty mountins",
];


(()=>{
  const savedTheme = localStorage.getItem("theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme : dark)").matches;

  const isDarkTheme = savedTheme ==="dark" || (!savedTheme && systemPrefersDark);
  document.body.classList.toggle("dark-theme",isDarkTheme);
  themeToggle.querySelector("i").className=isDarkTheme?"fa-solid fa-sun" : "fa-solid fa-moon";
})();

const toggleTheme = () => {
  const isDarkTheme = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme",isDarkTheme ? "dark":"light");
  themeToggle.querySelector("i").className = isDarkTheme ? "fa-solid fa-moon" : "fa-solid fa-sun";

};


/*const getImageDimensions = (aspectRatio , basesize=512) =>{
         
  const[width , height] = aspectRatio.split("/").map(Number);
  const scaleFactor = basesize / Math.sqrt(width * height);

  let calculatewidth =Math.round(width * scaleFactor);
  let calculateHeight = Math.round(height * scaleFactor);

  calculatewidth = Math.floor(calculatewidth / 16) * 16;
    calculateHeight = Math.floor(calculateHeight / 16) * 16;

    return{width : calculatewidth , height ,calculateHeight};
};*/
const getImageDimensions = (aspectRatio , basesize=512) =>{
  const [w , h] = aspectRatio.split("/").map(Number);
  const scaleFactor = basesize / Math.sqrt(w * h);

  let calculatedWidth  = Math.round(w * scaleFactor);
  let calculatedHeight = Math.round(h * scaleFactor);

  calculatedWidth  = Math.floor(calculatedWidth  / 16) * 16;
  calculatedHeight = Math.floor(calculatedHeight / 16) * 16;

  return { width: calculatedWidth, height: calculatedHeight };
};


const updateImageCard = (imgIndex , imgUrl) => {
  const imgCard = document.getElementById(`img-card-${imgIndex}`);
  if(!imgCard) return;

  imgCard.classList.remove("loading");
  imgCard.innerHTML = `<img src="${imgUrl}" alt=""class="result-img"/>
            <div class="img-overlay">
              <a href="${imgUrl}"  class="img-download-btn" download="${Date.now()}.png">
                <i class="fa-solid fa-download"></i>
              </a>
            </div>`;
}

const generateImages = (selectedModel , imagecount , aspectRatio , prompText) =>{

    //const MODEL_URL = `https://router.huggingface.co/nscale/v1/images/generations/${selectedModel}`;
   // const MODEL_URL = `https://api-inference.huggingface.co/models/${selectedModel}`;
const MODEL_URL = `https://api-inference.huggingface.co/models/${selectedModel}`;


  const {width , height} = getImageDimensions(aspectRatio);

  const imagePromises = Array.from({length : imagecount}, async(_, i) => {



 

       try{
const response = await fetch(MODEL_URL, {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${HF_TOKEN}`,
    "Content-Type": "application/json",
    // Optional but helpful:
    // "Accept": "image/png"
  },
  body: JSON.stringify({
    inputs: prompText,
    parameters: { width, height },
    options: { wait_for_model: true, use_cache: false },
  }),
});

   if(!response.ok) throw new Error((await response.json())?.error);
   
   const result = await response.blob();
   //console.log(result);
  updateImageCard(i , URL.createObjectURL(result));
  }
   catch (error){
    console.log(error);
   }
 })

/* async function generateImages() {
  await Promise.allSettled(imagePromises);
}
generateImages(); // call the function*/
Promise.allSettled(imagePromises);

}

const createImageCards = (selectedModel , imageCount , aspectRatio , prompText) => {
gridGallery.innerHTML="";

  for (let i = 0; i<imageCount; i++){
    gridGallery.innerHTML+=`<div class="img-card loading" id="img-card-${i}" style="aspect-ratio:${aspectRatio}">

             
            <div class="status-container">
              <div class="spinner"></div>
              <i class="fa-solid fa-triangle-exclamation">
                
              </i>
               <p class="status-text">Generating...</p>
            </div>
            <!--<img src="istockphoto-855073082-612x612.jpg" alt=""class="result-img"/> -->
            
          </div>`;
  }

generateImages(selectedModel , imageCount , aspectRatio , prompText);


};

const handleFormSubmit = (e) => {
         e.preventDefault();

         const selectedModel = modelSelect.value;
         const imageCount = parseInt(countSelect.value) || 1;
         const aspectRatio =ratioSelect.value || "1/1";
         const prompText = promptInput.value.trim();

         createImageCards(selectedModel , imageCount , aspectRatio ,prompText)
};


promptBtn.addEventListener("click",() => {
  const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];

  promptInput.value = prompt;
  promptInput.focus();
});
promptform.addEventListener("submit",handleFormSubmit);
themeToggle.addEventListener("click",toggleTheme);