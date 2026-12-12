'use strict';
// Profile, resume text, settings, and attempts stay in this browser only.
const KEYS={profile:'drishti.profile',attempts:'drishti.attempts',resume:'drishti.resume',active:'drishti.active'};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const escapeHTML=(value='')=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const shuffle=items=>[...items].sort(()=>Math.random()-.5);
const q=(text,options,answer,difficulty)=>({text,options,answer,difficulty});
// Each question carries its answer key and difficulty for randomized practice.
const aptitudeBank=[
 q('A train 180 m long crosses a pole in 9 seconds. What is its speed?', ['60 km/h','72 km/h','80 km/h','90 km/h'],1,'Easy'),
 q('A product marked at ₹1,200 is sold at a 10% discount. What is the selling price?', ['₹1,020','₹1,080','₹1,100','₹1,120'],1,'Easy'),
 q('The average of five consecutive integers is 24. What is the largest integer?', ['25','26','27','28'],1,'Easy'),
 q('A can finish a task in 12 days and B in 18 days. How long do they take working together?', ['6 days','7.2 days','8 days','9 days'],1,'Easy'),
 q('What is 35% of 240?', ['72','78','84','96'],2,'Easy'),
 q('A number is increased by 20% and then decreased by 20%. What is the net change?', ['No change','4% decrease','4% increase','8% decrease'],1,'Easy'),
 q('A bag has 3 red and 5 blue balls. What is the probability of drawing a red ball?', ['3/5','3/8','5/8','1/3'],1,'Easy'),
 q('Find the next number: 4, 9, 16, 25, 36, __', ['42','45','49','64'],2,'Easy'),
 q('A shopkeeper buys an item for ₹800 and sells it for ₹920. What is the profit percentage?', ['12%','15%','18%','20%'],1,'Easy'),
 q('If 5 notebooks cost ₹175, what do 8 notebooks cost at the same rate?', ['₹240','₹260','₹280','₹300'],2,'Easy'),
 q('A sum of ₹5,000 earns simple interest at 8% per annum for 3 years. Find the interest.', ['₹1,000','₹1,100','₹1,200','₹1,300'],2,'Medium'),
 q('Two pipes fill a tank in 20 and 30 minutes. How long together?', ['10 min','12 min','15 min','18 min'],1,'Medium'),
 q('A car travels 150 km at 50 km/h and returns at 75 km/h. What is the average speed?', ['55 km/h','60 km/h','62.5 km/h','65 km/h'],1,'Medium'),
 q('In a class of 60 students, 40% are women. How many men are there?', ['24','30','36','40'],2,'Medium'),
 q('If x:y = 3:5 and y:z = 10:7, what is x:z?', ['3:7','6:7','7:6','9:14'],1,'Medium'),
 q('A clock gains 5 minutes every hour. How much will it gain in 12 hours?', ['50 min','55 min','60 min','65 min'],2,'Medium'),
 q('A father is three times as old as his son. In 12 years, he will be twice as old. How old is the son now?', ['10','12','14','16'],1,'Medium'),
 q('How many distinct arrangements can be made from the letters in CAT?', ['3','6','9','12'],1,'Medium'),
 q('A person walks 6 km north, 8 km east, then 6 km south. How far from the start?', ['6 km','8 km','10 km','14 km'],1,'Medium'),
 q('A solution has milk and water in the ratio 7:3. What fraction is water?', ['3/7','3/10','7/10','1/3'],1,'Medium'),
 q('A principal doubles in 8 years at simple interest. What is the annual rate?', ['10%','12.5%','15%','16%'],1,'Hard'),
 q('A and B together finish a job in 8 days. A alone takes 12 days. How long does B take?', ['18 days','20 days','24 days','28 days'],2,'Hard'),
 q('A 40 L mixture contains milk and water in the ratio 7:1. How much water must be added to make it 7:3?', ['8 L','10 L','12 L','14 L'],2,'Hard'),
 q('A two-digit number has digit sum 11. Reversing its digits increases it by 27. What is the number?', ['38','47','56','65'],0,'Hard'),
 q('A boat moves at 12 km/h in still water; stream speed is 3 km/h. How long upstream for 36 km?', ['3 h','4 h','4.5 h','6 h'],2,'Hard'),
 q('How many ways can a committee of 3 be selected from 8 people?', ['24','48','56','336'],2,'Hard'),
 q('A can complete 1/3 of a job in 5 days. At the same rate, how many days for 80% of the job?', ['10','12','13','15'],1,'Hard'),
 q('The area of a circle is 154 cm². Using π = 22/7, what is its radius?', ['6 cm','7 cm','8 cm','14 cm'],1,'Hard'),
 q('A invests ₹12,000 for 8 months and B invests ₹16,000 for 6 months. How should a ₹9,000 profit be split?', ['₹4,000 and ₹5,000','₹4,500 each','₹5,000 and ₹4,000','₹3,600 and ₹5,400'],1,'Hard'),
 q('A number leaves remainder 2 when divided by 5 and remainder 1 when divided by 3. Which is the smallest such number?', ['7','11','17','22'],0,'Hard')
];
const csBank=[
 q('Which process state indicates a process waiting for CPU allocation?', ['New','Ready','Running','Terminated'],1,'Easy'),
 q('Which scheduling algorithm gives each process a fixed time slice?', ['FCFS','SJF','Round Robin','Priority'],2,'Easy'),
 q('What is the main purpose of virtual memory?', ['Increase CPU speed','Run programs larger than physical memory','Prevent deadlocks','Replace cache'],1,'Easy'),
 q('Which is a necessary condition for deadlock?', ['Preemption','Circular wait','Context switch','Paging'],1,'Easy'),
 q('Which memory is volatile?', ['ROM','SSD','RAM','Flash'],2,'Easy'),
 q('In a relational database, a primary key must be:', ['Nullable and unique','Unique and not null','A foreign key','Always numeric'],1,'Easy'),
 q('Which SQL clause filters rows before grouping?', ['HAVING','ORDER BY','WHERE','GROUP BY'],2,'Easy'),
 q('What does a foreign key enforce?', ['Encryption','Referential integrity','Sorting','Normalization'],1,'Easy'),
 q('Which layer of the OSI model handles routing?', ['Transport','Network','Session','Data Link'],1,'Easy'),
 q('Which protocol provides reliable, connection-oriented delivery?', ['UDP','IP','TCP','ARP'],2,'Easy'),
 q('What is a context switch?', ['Changing a process from running to ready','Saving one process state and loading another','Moving data from RAM to disk','Changing user permissions'],1,'Medium'),
 q('Which page replacement policy can exhibit Belady’s anomaly?', ['LRU','Optimal','FIFO','LFU'],2,'Medium'),
 q('A semaphore initialized to 1 is commonly used as a:', ['Counting timer','Mutex','Page table','Scheduler'],1,'Medium'),
 q('Which normal form eliminates transitive dependencies?', ['1NF','2NF','3NF','BCNF only'],2,'Medium'),
 q('What does ACID atomicity guarantee?', ['Transactions are isolated','All operations happen or none do','Data is always replicated','Queries are deterministic'],1,'Medium'),
 q('Which SQL join returns every row from the left table and matching rows from the right?', ['INNER JOIN','RIGHT JOIN','LEFT JOIN','CROSS JOIN'],2,'Medium'),
 q('What is the time complexity of binary search on a sorted array?', ['O(1)','O(log n)','O(n)','O(n log n)'],1,'Medium'),
 q('Which TCP mechanism helps control the rate of data transmission?', ['ARP','Congestion control','DNS','Subnetting'],1,'Medium'),
 q('What does DNS primarily translate?', ['MAC addresses to ports','Domain names to IP addresses','IP addresses to URLs','Packets to frames'],1,'Medium'),
 q('Which device forwards packets between different networks?', ['Hub','Switch','Router','Repeater'],2,'Medium'),
 q('What is the classic solution to the producer-consumer problem?', ['Paging and segmentation','Mutex and counting semaphores','Round Robin','Binary search'],1,'Hard'),
 q('A system has 4 frames and references 1,2,3,4,1,2,5. Under FIFO, which page is evicted on reference 5?', ['1','2','3','4'],0,'Hard'),
 q('Which index structure is commonly used for efficient range queries in databases?', ['Hash table','B-tree','Stack','Bloom filter'],1,'Hard'),
 q('In an extendible hashing index, what does the global depth represent?', ['Number of buckets','Bits used to index the directory','Maximum key length','Records per page'],1,'Hard'),
 q('Which isolation anomaly occurs when a transaction reads data written by an uncommitted transaction?', ['Phantom read','Dirty read','Non-repeatable read','Lost update'],1,'Hard'),
 q('Which transport protocol feature ensures data is delivered in order?', ['IP fragmentation','Sequence numbers and reassembly','NAT','DNS caching'],1,'Hard'),
 q('A /26 IPv4 subnet has how many usable host addresses?', ['30','62','64','126'],1,'Hard'),
 q('What is the purpose of a three-way TCP handshake?', ['Encrypt the session','Synchronize sequence numbers and establish a connection','Resolve a domain name','Negotiate a subnet'],1,'Hard'),
 q('Which deadlock strategy guarantees no circular wait by imposing a resource ordering?', ['Banker’s detection','Resource hierarchy','Demand paging','Priority inversion'],1,'Hard'),
 q('Which schedule property guarantees a transaction’s effects persist after commit?', ['Consistency','Isolation','Durability','Atomicity'],2,'Hard')
];
    const dsaBank=[
      {title:'Two Sum',text:'Given an integer array nums and a target, return the indices of the two values that add up to target. Assume exactly one solution.',example:'nums = [2, 7, 11, 15], target = 9 → [0, 1]',code:'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const needed = target - nums[i];\n    if (seen.has(needed)) return [seen.get(needed), i];\n    seen.set(nums[i], i);\n  }\n}',explanation:'Store each value’s index as you scan. A complement lookup finds the pair in one pass: O(n) time and O(n) space.'},
      {title:'Reverse a String',text:'Return a new string containing the characters of the input in reverse order.',example:'input = "drishti" → "ithsird"',code:'function reverseString(value) {\n  return [...value].reverse().join(\'\');\n}',explanation:'Convert to characters, reverse, and join. This takes O(n) time and O(n) space.'},
      {title:'Palindrome Check',text:'Return true when a string reads the same forward and backward, ignoring letter case.',example:'input = "Level" → true',code:'function isPalindrome(value) {\n  const clean = value.toLowerCase();\n  return clean === [...clean].reverse().join(\'\');\n}',explanation:'Normalize the case, then compare the string with its reverse. Time and space are O(n).'},
      {title:'Maximum in an Array',text:'Return the largest number in a non-empty array without sorting it.',example:'nums = [4, 9, 2, 7] → 9',code:'function findMax(nums) {\n  let maximum = nums[0];\n  for (const value of nums) {\n    if (value > maximum) maximum = value;\n  }\n  return maximum;\n}',explanation:'Track the best value in one pass. This uses O(n) time and O(1) extra space.'},
      {title:'Binary Search',text:'Given a sorted array and target, return its index or -1 if it is absent.',example:'nums = [1, 3, 5, 8], target = 5 → 2',code:'function binarySearch(nums, target) {\n  let left = 0, right = nums.length - 1;\n  while (left <= right) {\n    const middle = Math.floor((left + right) / 2);\n    if (nums[middle] === target) return middle;\n    if (nums[middle] < target) left = middle + 1;\n    else right = middle - 1;\n  }\n  return -1;\n}',explanation:'Discard half the search range after each comparison. Time is O(log n), extra space O(1).'},
      {title:'Remove Duplicates',text:'Given a sorted array, return a new array containing each value once.',example:'nums = [1, 1, 2, 3, 3] → [1, 2, 3]',code:'function uniqueSorted(nums) {\n  return nums.filter((value, index) => index === 0 || value !== nums[index - 1]);\n}',explanation:'In a sorted array, duplicates are adjacent. Keep the first item and each item that differs from its predecessor.'},
      {title:'Move Zeroes',text:'Return an array with all zeroes moved to the end while preserving the order of other values.',example:'nums = [0, 1, 0, 3, 12] → [1, 3, 12, 0, 0]',code:'function moveZeroes(nums) {\n  const values = nums.filter(value => value !== 0);\n  return [...values, ...Array(nums.length - values.length).fill(0)];\n}',explanation:'Collect non-zero values in order, then append the required zeroes. Time and space are O(n).'},
      {title:'Valid Parentheses',text:'Return true if every opening bracket in a string is closed by the correct type in the correct order.',example:'input = "{[()]}" → true',code:`function isValid(value) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const char of value) {
    if ('([{'.includes(char)) stack.push(char);
    else if (stack.pop() !== pairs[char]) return false;
  }
  return stack.length === 0;
}`,explanation:'A stack matches each closing bracket with the most recent opener. Each character is processed once: O(n).'},
      {title:'Merge Sorted Arrays',text:'Merge two sorted arrays into one sorted array without sorting the result afterward.',example:'a = [1, 4], b = [2, 3] → [1, 2, 3, 4]',code:'function mergeSorted(a, b) {\n  const merged = [];\n  let i = 0, j = 0;\n  while (i < a.length && j < b.length) {\n    merged.push(a[i] <= b[j] ? a[i++] : b[j++]);\n  }\n  return merged.concat(a.slice(i), b.slice(j));\n}',explanation:'Two pointers always append the smaller next value. The merge takes O(n + m) time.'},
      {title:'First Unique Character',text:'Return the index of the first character that occurs exactly once, or -1 if none exists.',example:'input = "swiss" → 1',code:'function firstUnique(value) {\n  const counts = new Map();\n  for (const char of value) counts.set(char, (counts.get(char) || 0) + 1);\n  return [...value].findIndex(char => counts.get(char) === 1);\n}',explanation:'Count characters, then scan in original order for the first count of one. Time and space are O(n).'},
      {title:'Fibonacci Number',text:'Return the nth Fibonacci number, with F(0) = 0 and F(1) = 1.',example:'n = 7 → 13',code:'function fibonacci(n) {\n  let previous = 0, current = 1;\n  for (let i = 0; i < n; i++) {\n    [previous, current] = [current, previous + current];\n  }\n  return previous;\n}',explanation:'Iteratively keep only the previous two values. Time is O(n) and extra space is O(1).'},
      {title:'Factorial',text:'Return the factorial of a non-negative integer n. Define 0! as 1.',example:'n = 5 → 120',code:'function factorial(n) {\n  let result = 1;\n  for (let value = 2; value <= n; value++) result *= value;\n  return result;\n}',explanation:'Multiply each integer from 2 through n. Time is O(n) and extra space O(1).'},
      {title:'Valid Anagram',text:'Return true if two strings contain the same characters with the same frequencies.',example:'a = "listen", b = "silent" → true',code:'function isAnagram(a, b) {\n  if (a.length !== b.length) return false;\n  const counts = new Map();\n  for (const char of a) counts.set(char, (counts.get(char) || 0) + 1);\n  for (const char of b) {\n    const count = counts.get(char) || 0;\n    if (!count) return false;\n    counts.set(char, count - 1);\n  }\n  return true;\n}',explanation:'Compare character frequencies with a map. This takes O(n) time and O(k) space for k distinct characters.'},
      {title:'Contains Duplicate',text:'Return true if any value appears at least twice in an integer array.',example:'nums = [1, 2, 3, 1] → true',code:'function containsDuplicate(nums) {\n  return new Set(nums).size !== nums.length;\n}',explanation:'A set stores each distinct number once. A smaller set size means a duplicate exists.'},
      {title:'Missing Number',text:'An array contains distinct values from 0 to n with one missing. Return the missing value.',example:'nums = [3, 0, 1] → 2',code:'function missingNumber(nums) {\n  const n = nums.length;\n  const expected = n * (n + 1) / 2;\n  return expected - nums.reduce((sum, value) => sum + value, 0);\n}',explanation:'Subtract the actual sum from the arithmetic sum 0 through n. Time is O(n), extra space O(1).'},
      {title:'Second Largest',text:'Return the second-largest distinct number in an array, or null if it does not exist.',example:'nums = [8, 3, 8, 5] → 5',code:'function secondLargest(nums) {\n  let largest = -Infinity, second = -Infinity;\n  for (const value of nums) {\n    if (value > largest) [second, largest] = [largest, value];\n    else if (value < largest && value > second) second = value;\n  }\n  return second === -Infinity ? null : second;\n}',explanation:'Track the largest and second-largest distinct values during one pass: O(n) time and O(1) space.'},
      {title:'Rotate Array',text:'Return a copy of an array rotated right by k positions.',example:'nums = [1, 2, 3, 4, 5], k = 2 → [4, 5, 1, 2, 3]',code:'function rotateRight(nums, k) {\n  if (!nums.length) return [];\n  const shift = k % nums.length;\n  return [...nums.slice(-shift), ...nums.slice(0, -shift)];\n}',explanation:'Normalize k to the array length, then join the suffix and prefix. Time and space are O(n).'},
      {title:'Maximum Subarray',text:'Find the largest possible sum of a contiguous, non-empty subarray.',example:'nums = [-2, 1, -3, 4, -1, 2, 1] → 6',code:'function maxSubarray(nums) {\n  let current = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    current = Math.max(nums[i], current + nums[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}',explanation:'Kadane’s algorithm decides whether to extend the current range or start fresh. It runs in O(n) time.'},
      {title:'Character Frequency',text:'Return an object mapping every character in a string to its frequency.',example:'input = "aba" → { a: 2, b: 1 }',code:'function frequencies(value) {\n  const counts = {};\n  for (const char of value) counts[char] = (counts[char] || 0) + 1;\n  return counts;\n}',explanation:'Increment one counter for each character in a single pass: O(n) time.'},
      {title:'FizzBuzz',text:'Return strings from 1 through n, using Fizz for multiples of 3, Buzz for 5, and FizzBuzz for both.',example:'n = 5 → ["1", "2", "Fizz", "4", "Buzz"]',code:`function fizzBuzz(n) {
  return Array.from({ length: n }, (_, index) => {
    const value = index + 1;
    if (value % 15 === 0) return 'FizzBuzz';
    if (value % 3 === 0) return 'Fizz';
    if (value % 5 === 0) return 'Buzz';
    return String(value);
  });
}`,explanation:'Check the combined condition first, then each divisor. The loop is O(n).'}
    ];
    const roundInfo={aptitude:{title:'Aptitude',subtitle:'Quantitative reasoning & problem solving',minutes:1,kind:'quiz'},cs:{title:'CS Core Subjects',subtitle:'Operating systems, databases & networks',minutes:1,kind:'quiz'},dsa:{title:'DSA Coding',subtitle:'Data structures & algorithmic thinking',minutes:5,kind:'dsa'},ai:{title:'AI Interview',subtitle:'Speak your reasoning with confidence',minutes:1,kind:'interview'}};
    const defaultBuilder={aptitude:{difficulty:'Medium',count:10,skip:false},cs:{difficulty:'Medium',count:10,skip:false},dsa:{difficulty:'Medium',count:10,skip:false},ai:{difficulty:'Medium',count:10,skip:false}};
let profile=read(KEYS.profile,null),attempts=read(KEYS.attempts,[]),resumeText=read(KEYS.resume,''),directSessionLength=read('drishti.sessionLength',20),resumeFileLabel=read('drishti.resumeFileLabel','No file selected'),view='overview',authMode='signup',attemptFilter='all',builder=read('drishti.builder',defaultBuilder),run=null,timerInterval=null,chartInstance=null,mediaStream=null,speechRecognition=null,speechRecognitionStopping=false,interviewTimerInterval=null;
const main=document.getElementById('mainContent');
function showToast(message){const toast=document.getElementById('toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timeout);showToast.timeout=setTimeout(()=>toast.classList.remove('show'),2500)}
function activeAttempt(){return attempts[0]||null}
function initials(name='D'){return name.trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase()}
function updateNavIndicator(){
  const nav=document.querySelector('.nav-tabs'),indicator=document.getElementById('navIndicator'),active=nav?.querySelector(`.nav-tab[data-route="${view}"]`);
  if(!nav||!indicator||!active)return;
  indicator.style.width=`${active.offsetWidth}px`;
  indicator.style.transform=`translateX(${active.offsetLeft}px)`;
}
function updateChrome(){
  const loggedIn=Boolean(profile&&read(KEYS.active,false));
  document.getElementById('authView').classList.toggle('hidden',loggedIn);
  document.getElementById('appView').classList.toggle('hidden',!loggedIn);
  if(!loggedIn)return;
  document.getElementById('navAvatar').textContent=initials(profile.name);
  document.getElementById('navName').textContent=profile.name;
  document.querySelectorAll('.nav-tab').forEach(button=>button.classList.toggle('active',button.dataset.route===view));
  updateNavIndicator();
}
let revealObserver=null;
function observePageMotion(){
  revealObserver?.disconnect();
  const targets=main.querySelectorAll('.reveal');
  if(!('IntersectionObserver'in window)){targets.forEach(target=>target.classList.add('is-visible'));return}
  revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}
  }),{threshold:.12});
  targets.forEach(target=>revealObserver.observe(target));
}
function render(){
  clearInterval(timerInterval);clearInterval(interviewTimerInterval);updateChrome();
  if(!profile||!read(KEYS.active,false))return;
  const page={overview:renderOverview,drive:renderBuilder,direct:renderDirect,profile:renderProfile,player:renderPlayer,room:renderRoom}[view]||renderOverview;
  main.innerHTML=page();
  main.classList.remove('page-enter');
  requestAnimationFrame(()=>main.classList.add('page-enter'));
  observePageMotion();
  animateCounters();
  if(view==='player')startRoundTimer();
  if(view==='profile')drawChart();
  if(view==='room'||(view==='player'&&run?.mode==='direct'))startInterviewClock();
  if(view==='player'&&run?.mode==='direct'){const timer=document.getElementById('roomTimer');if(timer)timer.textContent=formatTime(run.sessionSeconds)}
}
function animateCounters(){
  const counters=main.querySelectorAll('[data-count]');
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){counters.forEach(counter=>counter.textContent=`${counter.dataset.count}${counter.dataset.suffix||''}`);return}
  counters.forEach(counter=>{
    const target=Number(counter.dataset.count)||0;
    const suffix=counter.dataset.suffix||'';
    const started=performance.now();
    const duration=650;
    const tick=now=>{
      const progress=Math.min(1,(now-started)/duration);
      counter.textContent=`${Math.round(target*(1-Math.pow(1-progress,3)))}${suffix}`;
      if(progress<1)requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
function setView(next){
  if(view==='player'&&next!=='player'&&currentRound()?.id==='ai')stopVoiceInput();
  document.querySelectorAll('.user-menu[open]').forEach(menu=>menu.open=false);
  view=next;render();
  window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function practiceStreak(){
  const days=new Set(attempts.map(item=>{
    const date=new Date(item.timestamp||'');
    if(Number.isNaN(date.getTime()))return null;
    date.setHours(0,0,0,0);
    return date.getTime();
  }).filter(day=>day!==null));
  if(!days.size)return 0;
  const today=new Date();today.setHours(0,0,0,0);
  let cursor=today.getTime();
  if(!days.has(cursor))cursor-=86400000;
  let streak=0;
  while(days.has(cursor)){streak++;cursor-=86400000}
  return streak;
}
function renderOverview(){
  const last=activeAttempt();
  const latestScore=last?Math.max(0,Math.min(100,Math.round(last.percent))):0;
  const scoredRounds=Object.entries(last?.rounds||{}).sort((a,b)=>b[1].percent-a[1].percent);
  const strongest=scoredRounds[0],growth=scoredRounds[scoredRounds.length-1];
  const streak=practiceStreak();
  const activity=attempts.slice(0,4).map((item,index)=>`<article class="activity-item reveal" style="--reveal-index:${index}"><span class="activity-marker">${index===0?'✳':'◌'}</span><div><strong>${escapeHTML(item.label)}</strong><small>${escapeHTML(item.dateLabel||'Practice session')}</small></div><b>${Math.round(item.percent)}%</b></article>`).join('');
  const recommendation=last?scoreSummary(last).growth:'Start with a full drive to see which rounds feel strongest.';
  return `<section class="stage-hero reveal">
    <div class="stage-hero-copy"><span class="eyebrow"><span class="live-dot"></span> THE WORK BEFORE THE BIG DAY</span><h1>Walk into your drive already <em>been there.</em></h1><p>Practice the pressure in a space made for progress. One clear rep at a time.</p><div class="hero-actions"><button class="btn btn-primary" data-action="start-full">Start full drive <span>↗</span></button><button class="btn secondary" data-action="start-interview">Interview only <span>↗</span></button></div><div class="hero-note"><span class="iris-mini" aria-hidden="true"></span> A calmer way to show what you know.</div></div>
    <div class="stage-hero-art" aria-label="Practice readiness preview"><div class="stage-orb stage-orb-violet"></div><div class="stage-orb stage-orb-coral"></div><div class="overview-iris" aria-hidden="true"><i></i><i></i><i></i><b>D</b></div>
      <div class="overview-glass-card question-preview"><span class="preview-label"><i></i> MOCK INTERVIEW · LIVE</span><p>“Tell me about a project you’re proud of.”</p><small>Your next answer starts here <b>▍</b></small></div>
      <div class="overview-glass-card readiness-preview"><div class="mini-progress-ring" style="--ring-value:${latestScore*3.6}deg"><span>${last?`<span data-count="${latestScore}" data-suffix="%">${latestScore}%</span>`:'—'}</span></div><div><small>READINESS</small><strong>${last?'Your latest score':'Your first rep awaits'}</strong></div></div>
      <div class="overview-next-chip"><span>↗</span><div><small>NEXT UP</small><strong>System Design round</strong></div><b>12 min</b></div>
    </div>
  </section>
  <section class="overview-stats" aria-label="Practice at a glance">
    <article class="stat-card glass-card reveal"><span class="stat-icon iris-stat" aria-hidden="true"></span><span class="stat-label">PRACTICE STREAK</span><strong><span data-count="${streak}">${streak}</span><small> ${streak===1?'day':'days'}</small></strong><p>${streak?'Keep the rhythm going.':'Begin your streak today.'}</p></article>
    <article class="stat-card glass-card reveal" style="--reveal-index:1"><span class="stat-icon">✳</span><span class="stat-label">SESSIONS DONE</span><strong><span data-count="${attempts.length}">${attempts.length}</span><small> ${attempts.length===1?'session':'sessions'}</small></strong><p>${attempts.length?'Every rep adds up.':'Your first one is waiting.'}</p></article>
    <article class="stat-card glass-card reveal" style="--reveal-index:2"><span class="stat-icon stat-violet">↗</span><span class="stat-label">STRONGEST ROUND</span><strong class="stat-round">${strongest?escapeHTML(strongest[1].title):'—'}</strong><p>${strongest?`${Math.round(strongest[1].percent)}% · Keep building on it.`:'Your best is still ahead.'}</p></article>
    <article class="stat-card glass-card reveal" style="--reveal-index:3"><span class="stat-icon stat-coral">◎</span><span class="stat-label">NEXT TO PRACTICE</span><strong class="stat-round">${growth?escapeHTML(growth[1].title):'Explore'}</strong><p>${growth?'A focused round can move the needle.':'Try a full drive to find your focus.'}</p></article>
  </section>
  <section class="overview-lower">
    <article class="recommendation-card glass-card reveal"><div class="recommendation-top"><span class="eyebrow">ONE CLEAR NEXT STEP</span><span class="recommendation-spark">✳</span></div><div class="recommendation-score"><div class="score-orbit" style="--score-angle:${latestScore*3.6}deg"><span class="iris-core-dot"></span></div><div><h2>${last?'Build on your last rep.':'The stage is yours.'}</h2><p>${escapeHTML(recommendation)}</p></div></div><button class="btn btn-primary" data-action="${last?'start-interview':'start-full'}">${last?'Practice this round':'Start your first drive'} <span>↗</span></button></article>
    <section class="activity-card glass-card reveal"><div class="section-heading"><div><span class="eyebrow">YOUR JOURNEY</span><h2>Recent activity</h2></div><button class="text-button" data-route="profile">View all <span>↗</span></button></div>${activity||`<div class="empty-state compact-empty"><span class="empty-iris" aria-hidden="true"></span><h3>Your story starts here.</h3><p>Complete a practice session and your progress will appear here.</p><button class="text-button" data-action="start-full">Take your first drive ↗</button></div>`}</section>
  </section>
  <section class="mode-section reveal"><div class="section-heading"><div><span class="eyebrow">CHOOSE YOUR REHEARSAL</span><h2>Practice your way.</h2></div><span class="mode-section-note">Built for your next big yes.</span></div><div class="mode-grid">
    <article class="mode-card glass-card"><div class="mode-top"><span class="mode-tag">01 · FULL SIMULATION</span><span class="mode-icon">⌁</span></div><h3>Placement Drive</h3><p>Aptitude, CS fundamentals, coding, and a spoken interview—one focused run.</p><button class="inline-link text-button" data-route="drive">Configure your drive <span>↗</span></button></article>
    <article class="mode-card glass-card"><div class="mode-top"><span class="mode-tag">02 · VOICE PRACTICE</span><span class="mode-icon">◉</span></div><h3>Direct Interview</h3><p>Find your voice with resume-aware prompts and thoughtful local practice feedback.</p><button class="inline-link text-button" data-route="direct">Enter the studio <span>↗</span></button></article>
  </div></section>`;
}
function roundMinutes(id,config){if(config.skip)return 0;return (Number(config.count)||1)*roundInfo[id].minutes}
function totalMinutes(){return Object.entries(builder).reduce((sum,[id,config])=>sum+roundMinutes(id,config),0)}
function renderBuilder(){
  const ids=['aptitude','cs','dsa','ai'];
  const activeCount=ids.filter(id=>!builder[id].skip).length;
  const cards=ids.map((id,index)=>{
    const item=builder[id],info=roundInfo[id],counts=[10,15,20];
    const difficulty=['Easy','Medium','Hard'].map(level=>`<button type="button" class="segment-button ${item.difficulty===level?'active':''}" data-action="set-builder-option" data-round="${id}" data-config="difficulty" data-value="${level}" aria-pressed="${item.difficulty===level}" ${item.skip?'disabled':''}>${level}</button>`).join('');
    const count=counts.map(value=>`<button type="button" class="segment-button count-segment ${Number(item.count)===value?'active':''}" data-action="set-builder-option" data-round="${id}" data-config="count" data-value="${value}" aria-pressed="${Number(item.count)===value}" ${item.skip?'disabled':''}>${value}</button>`).join('');
    const glyph={aptitude:'◈',cs:'⌘',dsa:'⌁',ai:'◎'}[id];
    return `<article class="round-card ${item.skip?'skipped':''} reveal" style="--round-index:${index}"><div class="round-index round-index-${id}" aria-label="Round ${index+1}"><span>${glyph}</span><small>0${index+1}</small></div><div class="round-intro"><div class="round-title">${info.title}</div><div class="round-sub">${info.subtitle}</div></div><button class="skip-toggle ${item.skip?'on':''}" data-action="toggle-skip" data-round="${id}" aria-pressed="${item.skip}">${item.skip?'Skipped':'Skip round'}</button><div class="round-settings"><div class="compact-field"><span class="control-label">Difficulty</span><div class="segmented-control" role="group" aria-label="${info.title} difficulty">${difficulty}</div></div><div class="compact-field"><span class="control-label">${id==='dsa'?'Problems':id==='ai'?'Prompts':'Questions'}</span><div class="segmented-control count-control" role="group" aria-label="${info.title} ${id==='dsa'?'problems':id==='ai'?'prompts':'questions'}">${count}</div></div></div></article>`;
  }).join('');
  return `<div class="page-heading builder-heading reveal"><div><span class="eyebrow">THE REHEARSAL · 01</span><h1>Build your <em>placement drive.</em></h1><p>Choose your pace. Your rounds are staged in order, ready when you are.</p></div><div class="builder-overview glass-card"><span class="builder-overview-label">YOUR CONFIGURATION</span><div><strong>${activeCount} / 4 rounds</strong><span class="builder-overview-divider">·</span><span>◷ &nbsp;~${totalMinutes()} min</span></div></div></div><div class="builder-layout"><div class="round-list" aria-label="Placement rounds">${cards}</div><aside class="builder-summary glass-card"><div class="builder-summary-top"><span class="eyebrow">RUN OVERVIEW</span><span class="builder-summary-count">${activeCount} active</span></div><h3>Your run.</h3>${ids.map((id,index)=>`<div class="summary-row ${builder[id].skip?'is-skipped':''}"><span><i>${String(index+1).padStart(2,'0')}</i>${roundInfo[id].title}</span><strong>${builder[id].skip?'Skipped':`${roundMinutes(id,builder[id])} min`}</strong></div>`).join('')}<div class="summary-total"><span>Estimated time</span><strong data-total-minutes>${totalMinutes()}<small> min</small></strong></div><button class="btn btn-primary wide" data-action="begin-drive" ${activeCount===0?'disabled':''}>Start placement drive <span>↗</span></button><p class="small-muted">Skipped rounds are left out of your score.</p></aside></div>`;
}
function renderDirect(){
  const durations=[10,20,30];
  const hasResume=resumeFileLabel!=='No file selected';
  return `<section class="studio-shell">
    <header class="studio-intro reveal"><div class="studio-intro-copy"><span class="eyebrow">THE REHEARSAL · 02</span><h1>Walk in ready to be <em>understood.</em></h1><p>Bring your experience into the room. Shape a practice session around the work you’re proud of.</p><div class="studio-proof"><span class="iris-mini" aria-hidden="true"></span> Your voice. Your pace. Your next step.</div></div><div class="studio-hero-visual" aria-hidden="true"><div class="studio-iris"><i></i><i></i><b>◉</b></div><div class="studio-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="studio-steps" aria-label="Interview setup steps"><span class="current"><i>01</i> Your story</span><span><i>02</i> Room check</span><span><i>03</i> Practice</span></div></header>
    <div class="studio-workspace">
      <section class="resume-panel glass-card reveal"><div class="studio-panel-heading"><div><span class="studio-step-label">01 / YOUR STORY</span><h2>Start with what makes you, <em>you.</em></h2><p>Upload a resume or share a few lines to make your prompts feel more relevant.</p></div><span class="studio-panel-mark">01</span></div>
        <label class="resume-drop" for="resumeFile" tabindex="0"><input class="resume-input" type="file" id="resumeFile" accept=".pdf,.txt,application/pdf,text/plain" aria-label="Choose a PDF or text resume"><span class="resume-upload-mark" aria-hidden="true">↑</span><strong>Drop your resume here</strong><span>or browse files · PDF or TXT · Max 8 MB</span><small id="resumeFileName">${escapeHTML(resumeFileLabel)}</small></label>
        ${hasResume?`<div class="file-chip"><span class="file-chip-icon" aria-hidden="true">▤</span><span class="file-chip-name">${escapeHTML(resumeFileLabel)}</span><button type="button" class="file-remove" data-action="remove-resume-file" aria-label="Remove resume">×</button></div>`:''}
        <div class="resume-divider"><span>OR ADD YOUR STORY</span></div><div class="field resume-text-field"><label for="resumeText">A few lines about your experience</label><textarea id="resumeText" placeholder="Projects, tools you’ve used, and the work you’re proud of...">${escapeHTML(resumeText)}</textarea><span class="field-hint">Only used to tailor local practice prompts.</span></div>
      </section>
      <aside class="studio-sidebar">
        <section class="studio-side-panel glass-card reveal"><div class="studio-panel-heading"><div><span class="studio-step-label">02 / ROOM CHECK</span><h2>Settle into your space.</h2></div><span class="studio-panel-mark">02</span></div><div class="device-list"><div class="device-indicator" data-device="camera"><span class="device-icon" aria-hidden="true">◉</span><span>Camera</span><strong class="device-state">Not checked</strong></div><div class="device-indicator" data-device="microphone"><span class="device-icon" aria-hidden="true">⌁</span><span>Microphone</span><strong class="device-state">Not checked</strong></div></div><div class="mic-level-meter" aria-hidden="true">${Array.from({length:18},(_,index)=>`<i style="--bar:${(index*7)%17+5}px"></i>`).join('')}</div><div class="check-status" id="deviceStatus" aria-live="polite">Check access before you enter the practice room.</div><button class="btn secondary wide" data-action="device-check">Check camera &amp; mic</button></section>
        <section class="studio-side-panel session-panel glass-card reveal"><div class="studio-panel-heading"><div><span class="studio-step-label">03 / PRACTICE</span><h2>Choose your pace.</h2></div><span class="studio-panel-mark">03</span></div><div class="duration-control" role="group" aria-label="Interview duration">${durations.map((duration,index)=>`<button type="button" class="duration-option ${directSessionLength===duration?'active':''}" data-action="set-interview-duration" data-value="${duration}" aria-pressed="${directSessionLength===duration}"><span>${duration}</span><small>${['Quick','Standard','Deep'][index]}</small></button>`).join('')}</div><p class="duration-note">${directSessionLength} minutes · You can finish whenever you’re ready.</p><button class="btn btn-primary wide enter-room-button" data-action="enter-room">Enter interview room <span>↗</span></button></section>
        <p class="studio-privacy"><span aria-hidden="true">◈</span> Resume text stays on this device. No audio is saved.</p>
      </aside>
    </div>
  </section>`;
}
function scoreSummary(attempt){
  const rows=Object.entries(attempt.rounds||{});
  if(!rows.length)return {strong:'Keep practicing',growth:'Complete more rounds',tip:'Start with a short, focused session.'};
  const best=rows.reduce((a,b)=>a[1].percent>=b[1].percent?a:b);
  const worst=rows.reduce((a,b)=>a[1].percent<=b[1].percent?a:b);
  const tied=Math.round(best[1].percent)===Math.round(worst[1].percent);
  const growth=rows.length===1?'Complete another round to compare areas of focus.':tied?'Your scores are even across rounds. Try a higher difficulty to find your next growth area.':`Give ${roundInfo[worst[0]]?.title||worst[0]} another pass (${Math.round(worst[1].percent)}%).`;
  return {strong:`${roundInfo[best[0]]?.title||best[0]} is a strength (${Math.round(best[1].percent)}%).`,growth,tip:'Review missed concepts, then try a different difficulty.'};
}
function renderProfile(){
  const current=activeAttempt(),fullName=escapeHTML(profile.name);
  const filteredAttempts=attempts.filter(item=>attemptFilter==='all'||(attemptFilter==='drive'?item.label.toLowerCase().includes('drive'):item.label.toLowerCase().includes('interview')));
  const history=filteredAttempts.map((item,index)=>`<article class="history-row reveal" style="--reveal-index:${index}"><span class="history-iris" aria-hidden="true"></span><div class="history-title"><strong>${escapeHTML(item.label)}</strong><div class="date">${escapeHTML(item.dateLabel||'Practice session')} · ${Object.keys(item.rounds||{}).length} rounds</div></div><span class="score-badge">${Math.round(item.percent)}<small>%</small></span></article>`).join('');
  const feedback=current?scoreSummary(current):null;
  const roundNames=current?Object.values(current.rounds).map(row=>escapeHTML(row.title)).join(' · '):'';
  return `<div class="page-heading profile-heading reveal"><div><span class="eyebrow">THE REHEARSAL · YOUR PROGRESS</span><h1>Your work, <em>in focus.</em></h1><p>A clear view of every rep you’ve put in—and what to practice next.</p></div><button class="btn secondary" data-action="print"><span aria-hidden="true">↓</span> Download scorecard</button></div>
  <div class="profile-grid">
    <aside class="profile-card glass-card reveal"><div class="profile-card-top"><span class="profile-avatar">${escapeHTML(initials(profile.name))}</span><span class="profile-card-mark">DRISHTI MEMBER</span></div><h2>${fullName}</h2><p class="email">${escapeHTML(profile.email)}</p><div class="profile-detail"><span>Degree</span><strong>${escapeHTML(profile.course||'Not added')}</strong></div><div class="profile-detail"><span>Branch</span><strong>${escapeHTML(profile.branch||'Not added')}</strong></div><div class="profile-detail"><span>Graduating</span><strong>${escapeHTML(profile.year||'—')}</strong></div><div class="profile-detail"><span>Sessions</span><strong>${attempts.length}</strong></div>${profile.goals?.length?`<div class="profile-goals"><span class="stat-label">TARGET ROLES</span><div>${profile.goals.map(goal=>`<span class="chip">${escapeHTML(goal)}</span>`).join('')}</div></div>`:''}</aside>
    <div class="profile-main">
      <section class="result-panel glass-card reveal"><div class="section-heading"><div><span class="eyebrow">THE SCORECARD</span><h2>Round by round.</h2></div>${current?`<span class="tag">${escapeHTML(current.dateLabel||'LATEST')}</span>`:''}</div><p class="result-caption">${current?`${escapeHTML(current.label)} · ${roundNames}`:'Your practice picture will come into focus after your first session.'}</p>${current?'<div class="chart-wrap"><canvas id="scoreChart" aria-label="Round-wise score chart"></canvas></div>':`<div class="empty-state"><span class="empty-iris" aria-hidden="true"></span><h3>Your first score is waiting.</h3><p>Complete a drive or interview to see your strengths take shape.</p><button class="btn btn-primary" data-route="drive">Take your first drive <span>↗</span></button></div>`}</section>
      ${feedback?`<section class="feedback-grid reveal"><article class="feedback-item"><span class="eyebrow">YOUR EDGE</span><p>${escapeHTML(feedback.strong)}</p></article><article class="feedback-item"><span class="eyebrow">NEXT FOCUS</span><p>${escapeHTML(feedback.growth)}</p></article><article class="feedback-item"><span class="eyebrow">A SMALL TIP</span><p>${escapeHTML(feedback.tip)}</p></article></section>`:''}
    </div>
  </div>
  <section class="history glass-card reveal"><div class="history-head"><div><span class="eyebrow">EVERY REP COUNTS</span><h2>Attempt history</h2></div><span class="tag">${attempts.length} ${attempts.length===1?'session':'sessions'}</span></div><div class="history-filters" role="group" aria-label="Filter practice sessions">${[['all','All sessions'],['drive','Placement drives'],['interview','Interviews']].map(([value,label])=>`<button type="button" class="history-filter ${attemptFilter===value?'active':''}" data-action="filter-history" data-filter="${value}" aria-pressed="${attemptFilter===value}">${label}</button>`).join('')}</div><div class="history-list">${history||`<div class="empty-state compact-empty"><span class="empty-iris" aria-hidden="true"></span><h3>No sessions in this view.</h3><p>${attempts.length?'Try another filter to find a practice session.':'Your first practice session will appear here.'}</p>${attempts.length?'':'<button class="text-button" data-route="drive">Take your first drive ↗</button>'}</div>`}</div></section>
  <p class="print-only small-muted">Generated locally by Drishti. Practice data is stored in this browser.</p>`;
}
function drawChart(){
  const current=activeAttempt();
  if(!current)return;
  const labels=Object.values(current.rounds).map(row=>row.title);
  const values=Object.values(current.rounds).map(row=>Math.round(row.percent));
  const canvas=document.getElementById('scoreChart');
  if(!canvas)return;
  const styles=getComputedStyle(document.documentElement);
  const textColor=styles.getPropertyValue('--muted').trim();
  const gridColor=styles.getPropertyValue('--border').trim();
  const palette=['#7c5cff','#ff6b35','#42c990','#7bb5ff'];
  if(window.Chart){
    if(chartInstance)chartInstance.destroy();
    chartInstance=new Chart(canvas,{
      type:'bar',
      data:{labels,datasets:[{label:'Score (%)',data:values,backgroundColor:palette,borderRadius:9,maxBarThickness:52}]},
      options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:{duration:750,easing:'easeOutQuart'},
        scales:{
          y:{beginAtZero:true,max:100,ticks:{stepSize:25,color:textColor,font:{family:'JetBrains Mono',size:9}},grid:{color:gridColor}},
          x:{ticks:{color:textColor,font:{family:'Inter',size:9}},grid:{display:false}}
        },
        plugins:{legend:{display:false},tooltip:{callbacks:{label:context=>`${context.raw}%`}}}
      }
    });
    return;
  }
  const context=canvas.getContext('2d');
  const scale=devicePixelRatio||1;
  canvas.width=canvas.clientWidth*scale;
  canvas.height=canvas.clientHeight*scale;
  context.scale(scale,scale);
  const unit=canvas.clientWidth/labels.length;
  labels.forEach((label,index)=>{
    const barHeight=(values[index]/100)*(canvas.clientHeight-45);
    context.fillStyle=palette[index%palette.length];
    context.fillRect(index*unit+unit*.25,canvas.clientHeight-28-barHeight,unit*.5,barHeight);
    context.fillStyle=textColor;
    context.font='9px Inter';
    context.textAlign='center';
    context.fillText(label.slice(0,13),index*unit+unit/2,canvas.clientHeight-9);
  });
}
  function makeRun(mode,rounds,options={}){const sessionLength=options.sessionLength??20;run={mode,rounds:rounds.map(id=>({id,config:{...builder[id]}})),index:0,results:{},current:null,finished:false,startedAt:Date.now(),resume:options.resume??resumeText,sessionLength,sessionSeconds:sessionLength*60};setView(mode==='direct'?'room':'player')}
function beginFullDrive(){const ids=['aptitude','cs','dsa','ai'].filter(id=>!builder[id].skip);if(!ids.length)return showToast('Choose at least one round to begin.');makeRun('drive',ids)}
function beginInterviewOnly(){builder.ai.skip=false;write('drishti.builder',builder);makeRun('interview',[ 'ai' ])}
function currentRound(){return run?.rounds[run.index]}
  function getQuestions(id,config){const bank=id==='aptitude'?aptitudeBank:csBank;const matched=shuffle(bank.filter(item=>item.difficulty===config.difficulty));const remaining=shuffle(bank.filter(item=>item.difficulty!==config.difficulty));return matched.concat(remaining).slice(0,Math.min(Number(config.count)||10,bank.length))}
  function initializeRound(){if(!run||!currentRound())return;const item=currentRound();if(item.id==='aptitude'||item.id==='cs'){if(!item.data)item.data={questions:getQuestions(item.id,item.config),answers:{},position:0,seconds:getQuestionsDuration(item)} }else if(item.id==='dsa'){if(!item.data)item.data={tasks:shuffle(dsaBank).slice(0,Math.min(Number(item.config.count)||10,dsaBank.length)),position:0,submitted:false,assessments:[],code:''}}else if(item.id==='ai'){if(!item.data)item.data={questions:interviewQuestions(run.resume,Number(item.config.count)||10),answers:[],position:0,seconds:0}}}
function getQuestionsDuration(item){return (item.config.count||10)*60}
function renderPlayer(){if(!run)return '<div class="empty-state"><h3>No active session</h3></div>';initializeRound();const item=currentRound();if(!item)return renderFinalSummary();const id=item.id;if(id==='aptitude'||id==='cs')return renderQuiz(item);if(id==='dsa')return renderDSA(item);return renderAIInterview(item)}
function renderQuiz(item){
  const data=item.data;
  if(!data.questions.length)return `<section class="player-shell"><div class="page-heading"><h1>No questions found.</h1></div><button class="btn" data-action="finish-round" data-score="0">Continue</button></section>`;
  const index=data.position,question=data.questions[index],selected=data.answers[index],progress=(index+1)/data.questions.length*100;
  return `<section class="player-shell"><div class="player-head"><div><span class="eyebrow">Round ${run.index+1} of ${run.rounds.length}</span><h1>${roundInfo[item.id].title}</h1></div><div class="timer" id="roundTimer">${formatTime(data.seconds)}</div></div><div class="progress-track"><span style="width:${progress}%"></span></div><article class="quiz-card"><div class="question-meta"><span class="question-counter">QUESTION ${index+1} / ${data.questions.length}</span><span class="difficulty-pill ${question.difficulty.toLowerCase()}">${question.difficulty}</span></div><h2 class="question-text">${escapeHTML(question.text)}</h2><div class="answer-list">${question.options.map((option,optionIndex)=>`<button class="answer-option ${selected===optionIndex?'selected':''}" data-action="select-answer" data-index="${optionIndex}"><span class="answer-key">${String.fromCharCode(65+optionIndex)}</span><span>${escapeHTML(option)}</span></button>`).join('')}</div></article><div class="player-controls"><div class="right"><button class="btn secondary small" data-action="exit-session">Exit session</button><button class="btn secondary small" data-action="previous-question" ${index===0?'disabled':''}>← Previous</button></div><div class="right">${index<data.questions.length-1?`<button class="btn small" data-action="next-question">Next question →</button>`:`<button class="btn small" data-action="submit-quiz">Finish round ✓</button>`}</div></div></section>`;
}
function renderDSA(item){
  const data=item.data,task=data.tasks[data.position],progress=(data.position+(data.submitted?1:0))/data.tasks.length*100;
  const assessed=data.assessments[data.position]!==undefined;
  return `<section class="player-shell"><div class="player-head"><div><span class="eyebrow">Round ${run.index+1} of ${run.rounds.length} · Problem ${data.position+1} of ${data.tasks.length}</span><h1>DSA Coding</h1></div><span class="tag">${item.config.difficulty} · ${Number(item.config.count)*5} min</span></div><div class="progress-track"><span style="width:${progress}%"></span></div><article class="quiz-card"><span class="question-counter">PROBLEM ${String(data.position+1).padStart(2,'0')} · ARRAYS & STRINGS</span><div class="dsa-prompt"><h3>${escapeHTML(task.title)}</h3><p>${escapeHTML(task.text)}</p><p style="margin:0"><strong>Example:</strong> ${escapeHTML(task.example)}</p></div><div class="field"><label for="codeEditor">Your solution</label><textarea id="codeEditor" class="code-editor" spellcheck="false" placeholder="Write your solution here...">${escapeHTML(data.code)}</textarea></div>${data.submitted?`<div class="solution-box"><strong>Sample solution · JavaScript</strong><pre>${escapeHTML(task.code)}</pre><p style="margin:8px 0 0">${escapeHTML(task.explanation)}</p></div><div class="self-assess"><span class="small-muted" style="align-self:center">Self-assess your result:</span><button class="btn secondary small" data-action="assess-dsa" data-value="0">Needs another pass</button><button class="btn small" data-action="assess-dsa" data-value="100">Solved confidently</button></div>${assessed?`<p class="small-muted" style="margin:12px 0 0">Self-assessment recorded for this problem.</p>`:''}`:''}</article><div class="player-controls"><button class="btn secondary small" data-action="exit-session">Exit session</button>${data.submitted?`<button class="btn small" data-action="finish-dsa" ${assessed?'':'disabled'}>${data.position<data.tasks.length-1?'Next problem →':'Finish round ✓'}</button>`:`<button class="btn small" data-action="submit-dsa">Submit for sample solution</button>`}</div></section>`
}
function keywordList(text){const keywords=['Python','Java','JavaScript','React','SQL','C++','Node.js','AWS','Machine Learning','TensorFlow','Data Structures','MongoDB','Docker','HTML','CSS','Git'];const found=keywords.filter(word=>new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`,'i').test(text));return found}
function interviewQuestions(text,count){
  const keywords=keywordList(text),questionBank={
    Python:['Tell me about a project where you used Python. What was your role?','How do you decide between a list, tuple, and set in Python?'],
    React:['Walk me through a React project you built. How did you structure its components?','How do you manage state and side effects in a React application?'],
    SQL:['Describe a time you used SQL to answer a question or solve a problem.','How would you approach improving a slow database query?'],
    Java:['Tell me about a Java project you contributed to and one design decision you made.','How do you use interfaces and abstractions in your Java work?'],
    default:['Tell me about a project you are proud of and the impact it had.','Describe a difficult problem you faced and how you worked through it.','What kind of team environment helps you do your best work?','Tell me about a time you received feedback and what you changed.','What would you like to learn in your first year in this role?','How do you organize your work when you have competing deadlines?','Describe a time you took initiative without being asked.','What is a skill you have worked to improve recently?','How do you explain a technical idea to someone new to it?','Tell me about a mistake you made and what you learned.','How do you approach learning an unfamiliar tool or technology?','What contribution would you hope to make on a new team?','Describe a time you worked through a disagreement with a teammate.','How do you decide what to do first when a task is unclear?','What does good communication look like on a project team?','Tell me about a goal you set and how you made progress.','How do you respond when a project changes direction?','What kind of work gives you the most energy?','Describe a time you helped someone else succeed.','What would you like to ask us about this role?']
  };
  const tailored=keywords.flatMap(keyword=>questionBank[keyword]||[]);
  return [...shuffle(tailored),...shuffle(questionBank.default)].slice(0,Math.max(3,Number(count)||10));
}
function renderAIInterview(item){
  const data=item.data,question=data.questions[data.position];
  if(!question)return `<section class="player-shell"><div class="round-complete"><div class="complete-mark">✓</div><h2>Interview practice complete.</h2><p>Your spoken practice has been recorded in this session.</p><button class="btn" data-action="finish-ai">See your result ↗</button></div></section>`;
  const speechAvailable='speechSynthesis'in window;
  return `<section class="player-shell direct-practice-shell"><div class="player-head"><div><span class="eyebrow">ROUND ${run.index+1} / ${run.rounds.length} · PROMPT ${data.position+1} / ${data.questions.length}</span><h1>AI Interview</h1></div><div class="session-head-tools"><span class="tag ai-status" id="aiStatus"><i></i>Ready when you are</span><span class="timer timer-ring-label" id="roomTimer">${formatTime(run.sessionSeconds)}</span></div></div><div class="progress-track"><span style="width:${(data.position+1)/data.questions.length*100}%"></span></div><article class="quiz-card focus-question-card"><div class="focus-question-orbit" aria-hidden="true"><i></i><i></i><b>◉</b></div><span class="question-counter">TAKE A MOMENT. THEN ANSWER OUT LOUD.</span><h2 class="interview-question">${escapeHTML(question)}</h2><div class="waveform" id="waveform" aria-hidden="true">${Array.from({length:25},()=>'<i></i>').join('')}</div><div class="voice-controls"><button class="mic-control" data-action="listen-answer" aria-label="Start voice answer">●</button><span class="small-muted" id="speechStatus" role="status" aria-live="polite">${speechAvailable?'Tap the microphone to answer.':'Speech recognition is not available here. Type your answer below.'}</span></div><label class="sr-only" for="answerText">Your answer transcript or typed response</label><textarea class="field transcript-box" id="answerText" placeholder="Your answer transcript or typed response...">${escapeHTML(data.answers[data.position]?.text||'')}</textarea></article><div class="player-controls"><div class="right"><button class="btn secondary small" data-action="exit-session">Exit session</button><button class="btn secondary small" data-action="speak-question">↗ &nbsp;Hear question</button></div><button class="btn btn-primary" data-action="next-interview">${data.position<data.questions.length-1?'Save & next prompt →':'Finish interview ✓'}</button></div></section>`;
}
function renderRoom(){if(!run)return '<div class="empty-state"><span class="empty-iris" aria-hidden="true"></span><h3>No active session</h3></div>';initializeRound();return `<section class="player-shell direct-room-shell"><div class="page-heading reveal"><div><span class="eyebrow">THE REHEARSAL · ROOM CHECK COMPLETE</span><h1>Take a breath. <em>You’re ready.</em></h1><p>Your practice room is set. Start whenever it feels right.</p></div><div class="timer-ring"><span class="timer" id="roomTimer">${formatTime(run.sessionSeconds)}</span><small>MINUTES LEFT</small></div></div><div class="session-room"><div class="room-spotlight" aria-hidden="true"><i></i><i></i><b>◉</b></div><div class="room-top"><span class="tag live-practice-tag"><i></i> PRIVATE PRACTICE</span><span class="room-step-count">03 / 03 · PRACTICE</span></div><h2>Your next answer starts here.</h2><p class="room-meta">${keywordList(run.resume).length?`Resume focus: ${keywordList(run.resume).map(escapeHTML).join(', ')}`:'General behavioral interview prompts'} <span>·</span> ${run.sessionLength} minute session</p><div class="room-actions"><button class="btn btn-primary" data-action="begin-room-interview" ${run.sessionExpired?'disabled':''}>${run.sessionExpired?'Session expired':'Begin with first question'} <span>↗</span></button><button class="btn secondary" data-action="exit-session">Exit session</button></div><p class="room-privacy"><span>◈</span> Your camera and microphone are not recorded.</p></div></section>`}
function renderFinalSummary(){const results=run.results||{};const keys=Object.keys(results);const score=keys.length?Math.round(keys.reduce((sum,key)=>sum+results[key].percent,0)/keys.length):0;return `<section class="player-shell"><div class="round-complete"><div class="complete-mark">✓</div><span class="eyebrow">Practice session complete</span><h2>That’s a strong rep.</h2><p>Your score: <strong>${score}%</strong> across ${keys.length} completed ${keys.length===1?'round':'rounds'}.</p><div class="dsa-prompt" style="text-align:left">${keys.map(key=>`<div class="summary-row" style="color:#62655f"><span>${escapeHTML(results[key].title)}</span><strong style="color:#1c1d1b">${Math.round(results[key].percent)}%</strong></div>`).join('')}</div><button class="btn" data-action="save-attempt">Save scorecard &amp; finish ↗</button></div></section>`}
function formatTime(seconds){const safe=Math.max(0,seconds);return `${String(Math.floor(safe/60)).padStart(2,'0')}:${String(safe%60).padStart(2,'0')}`}
function startRoundTimer(){if(!run||!currentRound())return;initializeRound();const item=currentRound();if(!item.data.seconds)return;timerInterval=setInterval(()=>{if(view!=='player'||!currentRound())return;item.data.seconds=Math.max(0,item.data.seconds-1);const display=document.getElementById('roundTimer');if(display){display.textContent=formatTime(item.data.seconds);display.classList.toggle('warning',item.data.seconds<60)}if(item.data.seconds===0){clearInterval(timerInterval);showToast('Time is up. Your round is being submitted.');if(item.id==='aptitude'||item.id==='cs')finishQuiz();else render()}},1000)}
function finishQuiz(){const item=currentRound(),data=item.data;const correct=data.questions.reduce((sum,question,index)=>sum+(data.answers[index]===question.answer?1:0),0);completeRound(item.id,correct,data.questions.length)}
function completeRound(id,score,max){run.results[id]={title:roundInfo[id].title,score,max,percent:max?score/max*100:0};run.index++;if(run.index>=run.rounds.length){run.finished=true;setView('player')}else setView('player')}
function finishAI(){const item=currentRound(),answers=item.data.answers;const awarded=answers.reduce((score,answer)=>score+(answer?.text?.trim().length>=45?1:0),0);completeRound('ai',awarded,answers.length||1)}
function saveAttempt(){stopVoiceInput();const rows=run.results||{};const values=Object.values(rows);const percent=values.length?values.reduce((sum,item)=>sum+item.percent,0)/values.length:0;const now=new Date();const label=run.mode==='drive'?'Full placement drive':run.mode==='direct'?'Direct interview':'Interview practice';attempts.unshift({id:Date.now(),label,percent,rounds:rows,dateLabel:now.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}),timestamp:now.toISOString()});attempts=attempts.slice(0,50);write(KEYS.attempts,attempts);run=null;setView('profile');showToast('Scorecard saved on this device.')}
function startInterviewClock(){if(!run||run.mode!=='direct'||run.sessionExpired)return;interviewTimerInterval=setInterval(()=>{run.sessionSeconds=Math.max(0,run.sessionSeconds-1);const timer=document.getElementById('roomTimer');if(timer)timer.textContent=formatTime(run.sessionSeconds);if(run.sessionSeconds===0){clearInterval(interviewTimerInterval);run.sessionExpired=true;if(view==='player'&&currentRound()?.id==='ai'){stopVoiceInput();currentRound().data.position=currentRound().data.questions.length;render()}showToast('Your interview time is up.')}} ,1000)}
function stopVoiceInput({updateUI=false}={}){
  const recognition=speechRecognition;
  if(recognition){
    speechRecognitionStopping=true;
    recognition.onstart=null;
    recognition.onresult=null;
    recognition.onerror=null;
    recognition.onend=()=>{if(speechRecognition===recognition)speechRecognition=null;speechRecognitionStopping=false};
    try{recognition.stop()}catch{speechRecognition=null;speechRecognitionStopping=false}
  }else speechRecognitionStopping=false;
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  if(updateUI){
    const status=document.getElementById('speechStatus'),wave=document.getElementById('waveform'),button=document.querySelector('[data-action="listen-answer"]'),aiStatus=document.getElementById('aiStatus');
    if(status)status.textContent='Microphone stopped. You can edit your answer or start again.';
    if(wave)wave.classList.remove('active');
    aiStatus?.classList.remove('is-listening');
    if(button){button.classList.remove('listening');button.setAttribute('aria-label','Start voice answer');button.textContent='●'}
  }
}
function beginSpeechRecognition(){
  if(speechRecognitionStopping){showToast('Microphone is still stopping. Try again in a moment.');return}
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRecognition){showToast('Speech recognition is not supported. Type your answer instead.');return}
  try{
    const recognition=new SpeechRecognition();
    speechRecognition=recognition;
    recognition.lang='en-US';recognition.interimResults=true;recognition.continuous=true;
    const item=currentRound(),data=item.data,status=document.getElementById('speechStatus'),wave=document.getElementById('waveform'),button=document.querySelector('[data-action="listen-answer"]'),aiStatus=document.getElementById('aiStatus');
    recognition.onstart=()=>{if(speechRecognition!==recognition)return;if(status)status.textContent='Listening… speak naturally.';wave?.classList.add('active');aiStatus?.classList.add('is-listening');if(button){button.classList.add('listening');button.setAttribute('aria-label','Stop voice answer');button.textContent='■'}};
    recognition.onresult=event=>{
      if(speechRecognition!==recognition)return;
      const finalText=Array.from(event.results).filter(result=>result.isFinal).map(result=>result[0].transcript.trim()).filter(Boolean).join(' ');
      const interimText=Array.from(event.results).filter(result=>!result.isFinal).map(result=>result[0].transcript.trim()).filter(Boolean).join(' ');
      const transcript=[finalText,interimText].filter(Boolean).join(' '),box=document.getElementById('answerText');
      if(box){box.value=transcript;data.answers[data.position]={text:transcript}}
    };
    recognition.onerror=()=>{
      if(speechRecognition===recognition)speechRecognition=null;
      speechRecognitionStopping=false;
      if(status)status.textContent='Mic unavailable. You can type your answer or try again.';
      wave?.classList.remove('active');
      aiStatus?.classList.remove('is-listening');
      if(button){button.classList.remove('listening');button.setAttribute('aria-label','Start voice answer');button.textContent='●'}
    };
    recognition.onend=()=>{
      if(speechRecognition===recognition)speechRecognition=null;
      speechRecognitionStopping=false;
      if(status)status.textContent='Answer captured. You can add or edit the transcript.';
      wave?.classList.remove('active');
      aiStatus?.classList.remove('is-listening');
      if(button){button.classList.remove('listening');button.setAttribute('aria-label','Start voice answer');button.textContent='●'}
    };
    recognition.start();
  }catch(error){speechRecognition=null;showToast('Could not start speech recognition in this browser.')}
}
function speakCurrentQuestion(){if(!('speechSynthesis'in window))return showToast('Speech synthesis is not available in this browser.');const utterance=new SpeechSynthesisUtterance(currentRound().data.questions[currentRound().data.position]);utterance.rate=.95;window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance)}
function updateDeviceStatus(state,message){
  const status=document.getElementById('deviceStatus');
  if(status){status.textContent=message;status.className=`check-status ${state==='success'?'success':state==='fail'?'fail':''}`}
  const meter=document.querySelector('.mic-level-meter');
  if(meter)meter.dataset.state=state;
  document.querySelectorAll('.device-indicator').forEach(indicator=>{
    indicator.classList.toggle('ready',state==='success');
    indicator.classList.toggle('unavailable',state==='fail');
    indicator.classList.toggle('checking',state==='checking');
    const label=indicator.querySelector('.device-state');
    if(label)label.textContent=state==='success'?'Ready':state==='checking'?'Checking…':state==='fail'?'Unavailable':'Not checked';
  });
}
async function checkDevices(){
  if(!navigator.mediaDevices?.getUserMedia){updateDeviceStatus('fail','Camera and microphone checks need a secure browser context (HTTPS or localhost). You can still continue with typed answers.');return}
  updateDeviceStatus('checking','Checking camera and microphone permissions…');
  try{
    mediaStream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    mediaStream.getTracks().forEach(track=>track.stop());
    mediaStream=null;
    updateDeviceStatus('success','Camera and microphone are available. Devices are not left active.');
    showToast('Camera and microphone permissions are ready.');
  }catch(error){
    updateDeviceStatus('fail',`Device access was not granted (${error.name||'permission unavailable'}). You can still enter with typed answers.`);
  }
}
function extractPdfText(buffer){const bytes=new Uint8Array(buffer);let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));const fragments=[...binary.matchAll(/\(([^()]*(?:\\.[^()]*)*)\)\s*Tj/g)].map(match=>match[1].replace(/\\([()\\])/g,'$1'));return fragments.join(' ').replace(/[^\x20-\x7E\n]/g,' ').replace(/\s+/g,' ').slice(0,30000)}
async function handleResumeFile(file){
  if(!file)return;
  if(file.size>8*1024*1024){showToast('Please choose a file smaller than 8 MB.');return}
  resumeFileLabel=`${file.name} · ${(file.size/1024/1024).toFixed(1)} MB`;
  write('drishti.resumeFileLabel',resumeFileLabel);
  const filename=document.getElementById('resumeFileName');
  if(filename)filename.textContent=resumeFileLabel;
  if(file.type==='text/plain'||file.name.toLowerCase().endsWith('.txt'))resumeText=(await file.text()).slice(0,30000);
  else{try{resumeText=extractPdfText(await file.arrayBuffer());if(!resumeText.trim())showToast('This PDF has no easily readable text. Paste your resume text below.')}catch{showToast('Could not read the PDF. Paste your resume text below.')}}
  const box=document.getElementById('resumeText');
  if(box)box.value=resumeText;
  write(KEYS.resume,resumeText);
  if(resumeText)showToast('Resume text loaded locally.');
  if(view==='direct')render();
}
const authForm=document.getElementById('authForm');
const authError=document.getElementById('authError');
let authStep=1;
const authChoices={
  studentCourse:['B.Tech','B.E.','B.Sc.','BCA','M.Tech','M.E.','M.Sc.','MCA','MBA','Other'],
  studentBranch:['Computer Science','Information Technology','Electronics & Communication','Electrical Engineering','Mechanical Engineering','Civil Engineering','Data Science','Other']
};
authChoices.gradYear=Array.from({length:8},(_,index)=>String(new Date().getFullYear()+index));
function renderAuthStep(){
  const isLogin=authMode==='login';
  document.querySelectorAll('.auth-step').forEach(section=>{
    const active=isLogin?section.dataset.step==='1':Number(section.dataset.step)===authStep;
    section.classList.toggle('active',active);
    section.inert=!active;
    section.setAttribute('aria-hidden',String(!active));
  });
  document.getElementById('stepper').classList.toggle('hidden',isLogin);
  document.getElementById('loginOptions').classList.toggle('hidden',!isLogin);
  document.getElementById('localAuthNote').classList.toggle('hidden',!isLogin);
  document.getElementById('backButton').classList.toggle('hidden',isLogin||authStep===1);
  document.getElementById('stepProgress').style.width=`${isLogin?100:((authStep-1)/2)*100}%`;
  document.querySelectorAll('[data-step-label]').forEach(label=>{
    const step=Number(label.dataset.stepLabel);
    label.classList.toggle('active',!isLogin&&step===authStep);
    label.classList.toggle('complete',!isLogin&&step<authStep);
  });
  document.getElementById('submitLabel').textContent=isLogin?'Open my workspace':authStep===3?'Create my workspace':'Continue';
  document.getElementById('authSubmit').classList.toggle('is-final',!isLogin&&authStep===3);
}
function setAuthMode(mode){
  authMode=mode;
  authStep=1;
  document.getElementById('authSubmit').classList.remove('is-loading');
  document.getElementById('authSubmit').disabled=false;
  document.querySelector('.success-check')?.remove();
  document.getElementById('successBurst').classList.remove('celebrate');
  const isLogin=mode==='login';
  document.getElementById('authHeading').innerHTML=isLogin?'Good to <em>see</em> you,<br>future you.':'Interviews ko <em>face</em> karo,<br>darr ko nahi.';
  document.getElementById('authDescription').textContent=isLogin?'Your next confident answer is just around the corner. Pick up where your practice left off.':'Practice the moment before it matters. Your first confident answer starts here.';
  document.getElementById('authPrompt').textContent=isLogin?'New to Drishti?':'Already have a workspace?';
  document.getElementById('authModeToggle').textContent=isLogin?'Create an account':'Log in';
  document.getElementById('googleLabel').textContent=isLogin?'Continue with Google':'Continue with Google';
  document.getElementById('authTrust').innerHTML=isLogin?'<span aria-hidden="true">✦</span> Your progress is saved on this device.':'<span aria-hidden="true">✦</span> Free to start. No spam. <span class="trust-divider">·</span> Your progress stays on this device.';
  document.getElementById('stageCaption').classList.toggle('hidden',isLogin);
  document.getElementById('loginStageCard').classList.toggle('hidden',!isLogin);
  document.getElementById('authArt').classList.toggle('is-login',isLogin);
  document.querySelectorAll('[data-signup-only]').forEach(field=>{
    field.classList.toggle('hidden',isLogin);
    const input=field.querySelector('input');
    input.required=!isLogin;
  });
  document.getElementById('studentPassword').setAttribute('autocomplete',isLogin?'current-password':'new-password');
  document.querySelector('.password-strength').classList.toggle('hidden',isLogin);
  document.getElementById('studentPassword').setAttribute('minlength',isLogin?'1':'8');
  document.getElementById('studentPassword').setAttribute('aria-label',isLogin?'Password':'Create a password');
  document.querySelectorAll('[data-step="2"],[data-step="3"]').forEach(section=>section.classList.toggle('hidden',isLogin));
  authError.textContent='';
  authForm.classList.remove('has-error');
  renderAuthStep();
}
function validateAuthStep(){
  authError.textContent='';
  authForm.classList.remove('has-error');
  const section=authMode==='login'?document.querySelector('[data-step="1"]'):document.querySelector(`[data-step="${authStep}"]`);
  const requiredInputs=[...section.querySelectorAll('input[required]')].filter(input=>input.type!=='checkbox');
  let firstInvalid=null;
  for(const input of requiredInputs){
    const invalid=!input.checkValidity()||!input.value.trim();
    input.setAttribute('aria-invalid',String(invalid));
    const errorId=input.id==='studentName'?'nameError':input.id==='studentEmail'?'emailError':null;
    if(errorId)document.getElementById(errorId).textContent=invalid?(input.validity.typeMismatch?'Please enter a valid email address.':input.id==='studentName'?'Please enter your name.':'This field is required.'): '';
    if(invalid&&!firstInvalid)firstInvalid=input;
  }
  if(firstInvalid){
    authError.textContent=firstInvalid.id==='studentPassword'&&firstInvalid.validity.tooShort?'Use at least 8 characters for your password.':'A couple of details need your attention.';
    firstInvalid.focus();
    return false;
  }
  if(authMode==='signup'&&authStep===3&&!document.getElementById('termsAccepted').checked){
    authError.textContent='Please agree to the terms to create your local profile.';
    document.getElementById('termsAccepted').focus();
    return false;
  }
  return true;
}
function enterWorkspace(nextProfile){
  profile=nextProfile;
  write(KEYS.profile,profile);
  write(KEYS.active,true);
  setView('overview');
}
for(const [id,choices] of Object.entries(authChoices)){
  const field=document.getElementById(id).closest('.field');
  const list=field.querySelector('.select-options');
  list.innerHTML=choices.map(choice=>`<button type="button" class="select-option" role="option" aria-selected="false" tabindex="-1" data-value="${escapeHTML(choice)}">${escapeHTML(choice)}</button>`).join('');
}
function closeAuthSelects(){
  document.querySelectorAll('.custom-select[aria-expanded="true"]').forEach(button=>{
    button.setAttribute('aria-expanded','false');
    button.closest('.field').querySelector('.select-options').hidden=true;
  });
}
document.getElementById('authModeToggle').addEventListener('click',()=>setAuthMode(authMode==='signup'?'login':'signup'));
document.getElementById('backButton').addEventListener('click',()=>{if(authStep>1){authStep--;authError.textContent='';renderAuthStep()}});
document.querySelectorAll('.custom-select').forEach(button=>button.addEventListener('click',()=>{
  const isOpen=button.getAttribute('aria-expanded')==='true';
  closeAuthSelects();
  if(isOpen)return;
  button.setAttribute('aria-expanded','true');
  const list=button.closest('.field').querySelector('.select-options');
  list.hidden=false;
  list.querySelector('.select-option')?.focus();
}));
document.addEventListener('click',event=>{
  const option=event.target.closest('.select-option');
  if(option){
    const list=option.closest('.select-options');
    const field=option.closest('.field');
    const button=field.querySelector('.custom-select');
    const input=document.getElementById(button.dataset.select);
    input.value=option.dataset.value;
    document.getElementById(`${input.id==='studentCourse'?'degree':input.id==='studentBranch'?'branch':'year'}Label`).textContent=option.dataset.value;
    list.querySelectorAll('.select-option').forEach(item=>item.setAttribute('aria-selected',String(item===option)));
    button.classList.add('has-value');
    closeAuthSelects();
    button.focus();
    return;
  }
  if(!event.target.closest('.field'))closeAuthSelects();
});
document.addEventListener('keydown',event=>{
  const option=event.target.closest('.select-option');
  if(!option)return;
  const options=[...option.parentElement.querySelectorAll('.select-option')];
  const index=options.indexOf(option);
  const next=event.key==='ArrowDown'?options[Math.min(index+1,options.length-1)]:event.key==='ArrowUp'?options[Math.max(index-1,0)]:event.key==='Home'?options[0]:event.key==='End'?options[options.length-1]:null;
  if(next){event.preventDefault();next.focus()}
  if(event.key==='Escape'){event.preventDefault();closeAuthSelects();option.closest('.field').querySelector('.custom-select').focus()}
  if(event.key==='Enter'||event.key===' '){event.preventDefault();option.click()}
});
document.querySelectorAll('[data-password-toggle]').forEach(button=>button.addEventListener('click',()=>{
  const input=document.getElementById(button.dataset.passwordToggle);
  const show=input.type==='password';
  input.type=show?'text':'password';
  button.textContent=show?'Hide':'Show';
  button.setAttribute('aria-label',show?'Hide password':'Show password');
}));
document.getElementById('studentPassword').addEventListener('input',event=>{
  const value=event.currentTarget.value;
  const score=[value.length>=8,/[A-Z]/.test(value),/[0-9]/.test(value),/[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
  const labels=['Use 8+ characters','Could be stronger','Getting stronger','Strong password','Excellent password'];
  document.getElementById('strengthLabel').textContent=value?labels[score]:labels[0];
  document.querySelector('.strength-track').dataset.strength=String(score);
});
const authSubmit=document.getElementById('authSubmit');
authSubmit.addEventListener('pointermove',event=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||authSubmit.disabled)return;
  const bounds=authSubmit.getBoundingClientRect();
  authSubmit.style.setProperty('--magnetic-x',`${((event.clientX-bounds.left)/bounds.width-.5)*4}px`);
  authSubmit.style.setProperty('--magnetic-y',`${((event.clientY-bounds.top)/bounds.height-.5)*4}px`);
});
authSubmit.addEventListener('pointerleave',()=>{
  authSubmit.style.setProperty('--magnetic-x','0px');
  authSubmit.style.setProperty('--magnetic-y','0px');
});
const savedTheme=localStorage.getItem('drishti.authTheme');
if(savedTheme)document.documentElement.dataset.theme=savedTheme;
function currentTheme(){return document.documentElement.dataset.theme||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function updateThemeControls(){
  const next=currentTheme()==='dark'?'light':'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach(button=>button.setAttribute('aria-label',`Switch to ${next} theme`));
}
document.querySelectorAll('[data-theme-toggle]').forEach(button=>button.addEventListener('click',()=>{
  const next=currentTheme()==='dark'?'light':'dark';
  document.documentElement.dataset.theme=next;
  localStorage.setItem('drishti.authTheme',next);
  updateThemeControls();
}));
const colorScheme=window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener?.('change',()=>{if(!localStorage.getItem('drishti.authTheme'))updateThemeControls()});
updateThemeControls();
window.addEventListener('resize',updateNavIndicator);
document.getElementById('googleAuth').addEventListener('click',()=>showToast('Google sign-in is not connected. Use your local workspace instead.'));
document.getElementById('forgotPassword').addEventListener('click',()=>showToast('This local-only app does not store or reset passwords.'));
authForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!validateAuthStep()){
    authForm.classList.add('has-error');
    return;
  }
  const form=new FormData(authForm),email=String(form.get('email')).trim();
  if(authMode==='login'){
    const savedProfile=read(KEYS.profile,null);
    if(!savedProfile||String(savedProfile.email||'').toLowerCase()!==email.toLowerCase()){
      authError.textContent='No local workspace matches that email. Create an account on this device first.';
      authForm.classList.add('has-error');
      document.getElementById('studentEmail').focus();
      return;
    }
    document.getElementById('authSubmit').classList.add('is-loading');
    document.getElementById('authSubmit').disabled=true;
    document.getElementById('submitLabel').textContent='Opening your workspace…';
    setTimeout(()=>enterWorkspace(savedProfile),550);
    return;
  }
  if(authStep<3){
    authStep++;
    renderAuthStep();
    document.querySelector(`[data-step="${authStep}"]`).querySelector('button.custom-select,input:not([type="hidden"]),button')?.focus();
    return;
  }
  const goals=form.getAll('goals');
  const newProfile={
    name:String(form.get('name')).trim(),
    email,
    course:String(form.get('course')).trim(),
    branch:String(form.get('branch')).trim(),
    year:String(form.get('year')),
    goals,
    companies:String(form.get('companies')||'').trim()
  };
  if([newProfile.name,newProfile.email,newProfile.course,newProfile.branch,newProfile.year].some(value=>!value)){
    authError.textContent='Please complete your name, email, degree, branch, and graduation year.';
    return;
  }
  document.getElementById('authSubmit').classList.add('is-loading');
  document.getElementById('authSubmit').disabled=true;
  document.getElementById('successBurst').classList.add('celebrate');
  document.getElementById('submitLabel').textContent='You’re all set!';
  document.getElementById('submitLabel').insertAdjacentHTML('beforebegin','<span class="success-check" aria-hidden="true">✓</span>');
  setTimeout(()=>enterWorkspace(newProfile),850);
});
setAuthMode('signup');
document.addEventListener('click',async event=>{
  if(!event.target.closest('.user-menu'))document.querySelectorAll('.user-menu[open]').forEach(menu=>menu.open=false);
  const route=event.target.closest('[data-route]');
  if(route){event.preventDefault();setView(route.dataset.route);return}
  const button=event.target.closest('[data-action]');
  if(!button)return;
  const action=button.dataset.action;
  switch(action){
    case'logout':stopVoiceInput();write(KEYS.active,false);profile=read(KEYS.profile,null);run=null;setAuthMode('login');setView('overview');break;
    case'start-full':setView('drive');break;
    case'start-interview':beginInterviewOnly();break;
    case'toggle-skip':{const id=button.dataset.round;builder[id].skip=!builder[id].skip;write('drishti.builder',builder);render();break}
    case'set-builder-option':{const id=button.dataset.round,key=button.dataset.config;builder[id][key]=key==='count'?Number(button.dataset.value):button.dataset.value;write('drishti.builder',builder);render();break}
    case'set-interview-duration':directSessionLength=Number(button.dataset.value);write('drishti.sessionLength',directSessionLength);render();break;
    case'begin-drive':beginFullDrive();break;
    case'select-answer':{const data=currentRound().data;data.answers[data.position]=Number(button.dataset.index);render();break}
    case'next-question':{const data=currentRound().data;data.position=Math.min(data.position+1,data.questions.length-1);render();break}
    case'previous-question':{const data=currentRound().data;data.position=Math.max(0,data.position-1);render();break}
    case'submit-quiz':finishQuiz();break;
    case'submit-dsa':{const data=currentRound().data;data.code=document.getElementById('codeEditor').value.trim();if(!data.code){showToast('Add a solution before submitting.');return}data.submitted=true;render();break}
    case'assess-dsa':currentRound().data.assessments[currentRound().data.position]=Number(button.dataset.value);render();break;
    case'filter-history':attemptFilter=button.dataset.filter;render();break;
    case'finish-dsa':{
      const data=currentRound().data;
      if(data.position<data.tasks.length-1){data.position++;data.submitted=false;data.code='';render();break}
      const score=data.assessments.reduce((sum,value)=>sum+value,0)/data.tasks.length;
      completeRound('dsa',score,100);break
    }
    case'exit-session':if(confirm('Exit this session? Your current round will not be saved.')){stopVoiceInput();run=null;setView('overview')}break;
    case'listen-answer':if(speechRecognitionStopping)showToast('Microphone is still stopping. Try again in a moment.');else if(speechRecognition)stopVoiceInput({updateUI:true});else beginSpeechRecognition();break;
    case'speak-question':speakCurrentQuestion();break;
    case'next-interview':{const data=currentRound().data;data.answers[data.position]={text:document.getElementById('answerText').value.trim()};stopVoiceInput();data.position++;render();break}
    case'finish-ai':finishAI();break;
    case'save-attempt':saveAttempt();break;
    case'device-check':await checkDevices();break;
    case'remove-resume-file':{
      resumeFileLabel='No file selected';
      write('drishti.resumeFileLabel',resumeFileLabel);
      const input=document.getElementById('resumeFile');
      if(input)input.value='';
      render();
      showToast('Resume file removed. Your story text stays in your draft.');
      break
    }
    case'enter-room':{
      resumeText=document.getElementById('resumeText').value.trim().slice(0,30000);
      write(KEYS.resume,resumeText);
      builder.ai={...builder.ai,skip:false};
      write('drishti.builder',builder);
      makeRun('direct',['ai'],{resume:resumeText,sessionLength:directSessionLength});
      break
    }
    case'begin-room-interview':setView('player');break;
    case'print':{
      const label=button.innerHTML;
      button.disabled=true;
      button.setAttribute('aria-busy','true');
      button.innerHTML='<span class="button-spinner" aria-hidden="true"></span> Preparing scorecard…';
      requestAnimationFrame(()=>{
        try{window.print()}
        finally{button.innerHTML=label;button.disabled=false;button.removeAttribute('aria-busy')}
      });
      break
    }
  }
});
document.addEventListener('dragover',event=>{
  const dropzone=event.target.closest('.resume-drop');
  if(!dropzone)return;
  event.preventDefault();
  dropzone.classList.add('is-dragging');
});
document.addEventListener('dragleave',event=>{
  const dropzone=event.target.closest('.resume-drop');
  if(dropzone&&!dropzone.contains(event.relatedTarget))dropzone.classList.remove('is-dragging');
});
document.addEventListener('drop',event=>{
  const dropzone=event.target.closest('.resume-drop');
  if(!dropzone)return;
  event.preventDefault();
  dropzone.classList.remove('is-dragging');
  handleResumeFile(event.dataTransfer?.files?.[0]);
});
document.addEventListener('keydown',event=>{
  const dropzone=event.target.closest('.resume-drop');
  if(dropzone&&event.target===dropzone&&(event.key==='Enter'||event.key===' ')){
    event.preventDefault();
    dropzone.querySelector('input[type="file"]')?.click();
  }
});
document.addEventListener('change',event=>{const target=event.target;if(target.matches('[data-config]')){const id=target.dataset.round,key=target.dataset.config;builder[id][key]=key==='count'?Number(target.value):target.value;write('drishti.builder',builder);render()}if(target.id==='resumeFile')handleResumeFile(target.files?.[0]);if(target.id==='resumeText'){resumeText=target.value.slice(0,30000);write(KEYS.resume,resumeText)}});
document.addEventListener('input',event=>{if(event.target.id==='resumeText'){resumeText=event.target.value.slice(0,30000);write(KEYS.resume,resumeText)}if(event.target.id==='answerText'&&run&&currentRound()?.id==='ai'){const data=currentRound().data;data.answers[data.position]={text:event.target.value}}if(event.target.id==='codeEditor'&&run&&currentRound()?.id==='dsa')currentRound().data.code=event.target.value});
if(profile&&read(KEYS.active,false)){updateChrome();render()}else{document.getElementById('authView').classList.remove('hidden');document.getElementById('appView').classList.add('hidden')}
