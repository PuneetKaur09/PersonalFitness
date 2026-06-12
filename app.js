const defaultData = {
  goals: { calories: 1750, protein: 120 },
  workouts: {
    1: { title: "Pull", subtitle: "Back + Biceps + Core", emoji: "💪", exercises: [
      ["Lat Pulldown","Back","3×8–10"],
      ["Cable Row","Back","3×8–10"],
      ["Face Pull / Upright Row","Rear delts / Shoulders","3×12–15"],
      ["Bicep Curl","Biceps","3×10–12"],
      ["Hammer Curl","Biceps","3×10–12"],
      ["Core","Abs","8–12 min"]
    ]},
    2: { title: "Legs A", subtitle: "Glute + Hamstring Heavy", emoji: "🍑", exercises: [
      ["Hip Thrusts","Glutes","4×8–10"],
      ["Leg Curl Machine","Hamstrings","4×10"],
      ["Goblet Squats","Quads / Glutes","4×10"],
      ["Cable / Banded Kickbacks","Glutes","3×12–15 each leg"],
      ["Calf Raises","Calves","3×15"]
    ]},
    4: { title: "Push", subtitle: "Chest + Shoulders + Triceps", emoji: "🔥", exercises: [
      ["Flat Chest Press","Chest","3×8–10"],
      ["Incline Chest Press","Upper chest","3×8–10"],
      ["Shoulder Press","Shoulders","3×8–10"],
      ["Overhead Tricep Extension","Triceps","3×10–12"],
      ["Cable Pushdown","Triceps","3×10–12"]
    ]},
    5: { title: "Legs B", subtitle: "Glute + Quad Lighter", emoji: "⭐", exercises: [
      ["Leg Press","Quads / Glutes","3×10"],
      ["Leg Curl Machine","Hamstrings","3×10"],
      ["Leg Extensions","Quads","3×12–15"],
      ["Banded Side Steps","Outer glutes","3×20 each way"],
      ["Donkey Kicks","Glutes","3×15 each leg"],
      ["Calf Raises","Calves","3×15"]
    ]},
    6: { title: "Core / Sport", subtitle: "Abs + Pickleball / Tennis", emoji: "🎾", exercises: [
      ["Plank","Core","3×30–60 sec"],
      ["Dead Bug","Core","3×10 each side"],
      ["Russian Twists","Core","3×20"],
      ["Pickleball / Tennis","Cardio","30–60 min"]
    ]}
  },
  savedFoods: [
    ["Protein shake", 130, 25],
    ["Greek yogurt", 100, 18],
    ["2 eggs", 140, 12],
    ["Chicken breast", 220, 42],
    ["Paneer 100g", 265, 18],
    ["Roti", 120, 4],
    ["Rice 1 cup", 200, 4]
  ],
  tips: [
    "Progressive overload: one extra rep counts.",
    "For recomposition, hit protein first.",
    "Keep weight range healthy; focus on waist, strength, and consistency.",
    "Rest days are part of muscle growth.",
    "Don’t cut calories too low if your lifts are dropping."
  ]
};

const todayKey = () => new Date().toISOString().slice(0,10);
const load = () => JSON.parse(localStorage.getItem("puneetFit") || JSON.stringify(defaultData));
const save = (data) => localStorage.setItem("puneetFit", JSON.stringify(data));
let data = load();
let log = JSON.parse(localStorage.getItem("puneetFitLog") || "{}");
if (!log[todayKey()]) log[todayKey()] = {done:{}, meals:[], progress:null};

function currentWorkout(){
  const day = new Date().getDay();
  return data.workouts[day] || { title:"Rest Day", subtitle:"Walk, stretch, recover", emoji:"🌿", exercises:[] };
}

function render(){
  const w = currentWorkout();
  document.getElementById("todayLabel").textContent = new Date().toLocaleDateString(undefined,{weekday:"long", month:"short", day:"numeric"});
  document.getElementById("workoutTitle").textContent = w.title;
  document.getElementById("workoutSub").textContent = w.subtitle;
  document.getElementById("workoutEmoji").textContent = w.emoji;
  document.getElementById("calorieGoal").textContent = data.goals.calories;
  document.getElementById("proteinGoal").textContent = data.goals.protein;
  document.getElementById("goalCaloriesInput").value = data.goals.calories;
  document.getElementById("goalProteinInput").value = data.goals.protein;
  renderExercises(w);
  renderMeals();
  renderSavedFoods();
  renderProgress();
  document.getElementById("tipText").textContent = data.tips[Math.floor(Math.random()*data.tips.length)];
}

function renderExercises(w){
  const el = document.getElementById("exerciseList");
  if (!w.exercises.length){ el.innerHTML = `<div class="card"><h2>Rest day 🌿</h2><p class="muted">No lifting today. Optional walk/stretch.</p></div>`; return; }
  el.innerHTML = w.exercises.map((ex,i)=>{
    const key = `${w.title}-${i}`;
    const done = log[todayKey()].done[key];
    return `<div class="card exercise ${done?'done':''}" data-key="${key}">
      <div class="check"></div>
      <div style="flex:1">
        <h2>${ex[0]}</h2><small>${ex[1]} · ${ex[2]}</small>
        <div class="sets">
          <div class="set-row"><input placeholder="Set 1 wt"><input placeholder="Reps"><input placeholder="Notes"></div>
          <div class="set-row"><input placeholder="Set 2 wt"><input placeholder="Reps"><input placeholder="Notes"></div>
          <div class="set-row"><input placeholder="Set 3 wt"><input placeholder="Reps"><input placeholder="Notes"></div>
        </div>
      </div>
    </div>`
  }).join("");
  document.querySelectorAll(".exercise").forEach(card=>{
    card.addEventListener("click", e=>{
      if(e.target.classList.contains("check")){
        const k = card.dataset.key;
        log[todayKey()].done[k] = !log[todayKey()].done[k];
        localStorage.setItem("puneetFitLog", JSON.stringify(log)); render();
      } else card.classList.toggle("open");
    });
  });
}

function renderMeals(){
  const meals = log[todayKey()].meals;
  const cal = meals.reduce((s,m)=>s+Number(m.calories),0);
  const pro = meals.reduce((s,m)=>s+Number(m.protein),0);
  document.getElementById("caloriesTotal").textContent = cal;
  document.getElementById("proteinTotal").textContent = pro;
  document.getElementById("calorieBar").style.width = Math.min(100, cal/data.goals.calories*100)+"%";
  document.getElementById("proteinBar").style.width = Math.min(100, pro/data.goals.protein*100)+"%";
  document.getElementById("mealList").innerHTML = meals.length ? meals.map(m=>`<div class="item"><b>${m.name}</b><br><span class="muted">${m.calories} cal · ${m.protein}g protein</span></div>`).join("") : `<p class="muted">No meals logged yet.</p>`;
}

function renderSavedFoods(){
  document.getElementById("savedFoods").innerHTML = data.savedFoods.map(f=>`<button class="chip" data-food='${JSON.stringify(f)}'>${f[0]}</button>`).join("");
  document.querySelectorAll(".chip").forEach(btn=>btn.onclick=()=>{
    const f = JSON.parse(btn.dataset.food);
    log[todayKey()].meals.push({name:f[0], calories:f[1], protein:f[2]});
    localStorage.setItem("puneetFitLog", JSON.stringify(log)); render();
  });
}

function renderProgress(){
  const all = Object.entries(log).filter(([d,v])=>v.progress).sort().reverse();
  document.getElementById("progressList").innerHTML = all.length ? all.map(([d,v])=>`<div class="item"><b>${d}</b><br><span class="muted">${v.progress.weight || "-"} kg · Waist ${v.progress.waist || "-"} · Hips ${v.progress.hips || "-"}</span></div>`).join("") : `<p class="muted">No progress entries yet.</p>`;
}

document.getElementById("addFoodBtn").onclick = () => {
  const name = foodName.value.trim(), calories = Number(foodCalories.value), protein = Number(foodProtein.value);
  if(!name) return;
  log[todayKey()].meals.push({name, calories, protein});
  localStorage.setItem("puneetFitLog", JSON.stringify(log));
  foodName.value=foodCalories.value=foodProtein.value="";
  render();
};

document.getElementById("saveProgressBtn").onclick = () => {
  log[todayKey()].progress = {weight:weightInput.value, waist:waistInput.value, hips:hipsInput.value};
  localStorage.setItem("puneetFitLog", JSON.stringify(log)); render();
};

document.getElementById("saveGoalsBtn").onclick = () => {
  data.goals.calories = Number(goalCaloriesInput.value);
  data.goals.protein = Number(goalProteinInput.value);
  save(data); render();
};

document.querySelectorAll(".tab").forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById(btn.dataset.tab).classList.add("active");
});

document.getElementById("resetBtn").onclick = () => {
  if(confirm("Reset all saved app data?")){
    localStorage.removeItem("puneetFit");
    localStorage.removeItem("puneetFitLog");
    location.reload();
  }
};

if ("serviceWorker" in navigator) navigator.serviceWorker.register("service-worker.js");
render();