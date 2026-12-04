/* Question bank. Row format: [level, question, [4 options], correctIndex, explanation]
   level: e = Easy, m = Medium, h = Hard. Add rows to any array to grow the bank. */
const BANK = {
  space: { name: "Space", icon: "🚀", color: "#4cc9f0", desc: "Planets, stars and the missions that reach them.", q: [
    ["e","Which planet is known as the Red Planet?",["Venus","Mars","Jupiter","Mercury"],1,"Iron oxide (rust) on the surface gives Mars its reddish colour."],
    ["e","What sits at the centre of our solar system?",["The Moon","Earth","The Sun","Saturn"],2,"The Sun holds over 99% of the solar system's mass, so everything orbits it."],
    ["e","Which is the largest planet in our solar system?",["Neptune","Earth","Saturn","Jupiter"],3,"Jupiter is more than 300 times the mass of Earth."],
    ["e","Which planet is famous for its bright ring system?",["Saturn","Mars","Mercury","Venus"],0,"Saturn's rings are made mostly of ice particles and rock."],
    ["m","About how long does sunlight take to reach Earth?",["8 seconds","8 minutes","8 hours","8 days"],1,"The Sun is about 150 million km away and light covers that in roughly 8 minutes 20 seconds."],
    ["m","Which Indian mission landed near the Moon's south pole in 2023?",["Chandrayaan-3","Mangalyaan","Aditya-L1","Gaganyaan"],0,"Chandrayaan-3's Vikram lander touched down on 23 August 2023."],
    ["m","Which moon of Saturn has a thick nitrogen-rich atmosphere?",["Europa","Titan","Io","Ganymede"],1,"Titan's atmosphere is denser than Earth's and mostly nitrogen."],
    ["h","Which planet rotates on its side, with an axial tilt of about 98°?",["Neptune","Uranus","Mars","Saturn"],1,"Uranus is tipped over, likely from an ancient giant impact."],
    ["h","The Chandrasekhar limit is the maximum mass of what?",["A neutron star","A black hole","A stable white dwarf","A red giant"],2,"About 1.4 solar masses; beyond it a white dwarf collapses further or explodes."],
    ["h","What is the estimated age of the universe?",["4.6 billion years","13.8 billion years","100 billion years","1 trillion years"],1,"Measurements of the cosmic microwave background put it at about 13.8 billion years."]
  ]},
  web: { name: "Web Dev", icon: "💻", color: "#2ee59d", desc: "HTML, CSS and JavaScript fundamentals.", q: [
    ["e","What does HTML stand for?",["HyperText Markup Language","High Tech Modern Language","Hyperlink Text Mode Layout","Home Tool Markup Language"],0,"HTML describes the structure of a web page using markup."],
    ["e","Which CSS property changes the colour of text?",["font-style","text-color","color","background"],2,"`color` sets the foreground (text) colour."],
    ["e","Which keyword declares a constant in JavaScript?",["var","const","let","fixed"],1,"`const` creates a binding that cannot be reassigned."],
    ["e","Which tag creates a hyperlink in HTML?",["<link>","<href>","<a>","<url>"],2,"The anchor tag <a> with an href attribute makes a link."],
    ["m","Which array method adds an item to the end?",["push()","pop()","shift()","slice()"],0,"push() appends; pop() removes from the end."],
    ["m","What does === check in JavaScript?",["Value only","Type only","Value and type","Reference only"],2,"Strict equality compares both type and value, with no coercion."],
    ["m","Which CSS property controls the stacking order of positioned elements?",["order","z-index","layer","stack"],1,"Higher z-index values are drawn on top of lower ones."],
    ["h","What does typeof null return in JavaScript?",["\"null\"","\"undefined\"","\"object\"","\"number\""],2,"A historic quirk of the language: typeof null is \"object\"."],
    ["h","What happens to Promise.all if one promise rejects?",["It waits for all others","It rejects immediately","It ignores the error","It resolves with undefined"],1,"Promise.all rejects as soon as any input promise rejects."],
    ["h","What is event delegation?",["Cancelling all events","Handling child events on a parent using bubbling","Running events in a worker","Delaying events with timers"],1,"One listener on a parent catches events bubbling up from its children."]
  ]},
  science: { name: "Science", icon: "🧪", color: "#ffb703", desc: "Biology, chemistry and physics essentials.", q: [
    ["e","Which gas do plants absorb from the air for photosynthesis?",["Oxygen","Carbon dioxide","Nitrogen","Helium"],1,"Plants combine CO₂ and water with light energy to make sugars."],
    ["e","What is the chemical formula of water?",["O2","CO2","H2O","HO"],2,"Each water molecule has two hydrogen atoms and one oxygen atom."],
    ["e","Which organ pumps blood around the body?",["Lungs","Liver","Brain","Heart"],3,"The heart is a muscular pump that circulates blood."],
    ["e","What is the hardest natural substance?",["Diamond","Iron","Quartz","Granite"],0,"Diamond rates 10 on the Mohs hardness scale."],
    ["m","Which particle carries a negative charge?",["Proton","Neutron","Electron","Photon"],2,"Electrons are negatively charged; protons are positive."],
    ["m","Which organelle is called the powerhouse of the cell?",["Nucleus","Mitochondrion","Ribosome","Golgi body"],1,"Mitochondria produce most of the cell's ATP."],
    ["m","What is the pH of pure water at 25°C?",["0","5","7","14"],2,"Pure water is neutral, which is pH 7."],
    ["h","Which blood type is the universal red-cell donor?",["AB positive","A negative","B positive","O negative"],3,"O negative red cells lack A, B and Rh antigens."],
    ["h","Which organelle is the site of protein synthesis?",["Ribosome","Lysosome","Vacuole","Centriole"],0,"Ribosomes translate mRNA into proteins."],
    ["h","The Heisenberg uncertainty principle limits what?",["Speed of light","Precision of position and momentum together","Energy conservation","Atomic mass"],1,"You cannot know a particle's position and momentum both exactly at once."]
  ]},
  world: { name: "World", icon: "🌍", color: "#ff6b6b", desc: "Countries, capitals and landmarks.", q: [
    ["e","What is the capital of Japan?",["Seoul","Tokyo","Beijing","Bangkok"],1,"Tokyo has been Japan's capital since 1868."],
    ["e","Which is the largest ocean?",["Atlantic","Indian","Arctic","Pacific"],3,"The Pacific covers about a third of Earth's surface."],
    ["e","In which city is the Eiffel Tower?",["Paris","Rome","Madrid","Berlin"],0,"It was built for the 1889 World's Fair in Paris."],
    ["e","On which continent is the Sahara Desert?",["Asia","Australia","Africa","South America"],2,"The Sahara spans much of northern Africa."],
    ["m","What is the capital of Australia?",["Sydney","Melbourne","Canberra","Perth"],2,"Canberra was purpose-built as the capital as a compromise between Sydney and Melbourne."],
    ["m","Which is the smallest country in the world by area?",["Monaco","Vatican City","San Marino","Malta"],1,"Vatican City covers only about 0.44 square km."],
    ["m","Which country has the largest population today?",["China","USA","India","Indonesia"],2,"India overtook China as the most populous country in 2023."],
    ["h","Which strait separates Asia from North America?",["Bering Strait","Strait of Gibraltar","Strait of Malacca","Hormuz"],0,"The Bering Strait lies between Russia's Chukotka and Alaska."],
    ["h","Mount Kilimanjaro is in which country?",["Kenya","Uganda","Ethiopia","Tanzania"],3,"Africa's highest peak stands in north-eastern Tanzania."],
    ["h","Which country spans the most time zones, counting overseas territories?",["Russia","USA","France","China"],2,"France's overseas territories give it 12 or more time zones."]
  ]}
};
