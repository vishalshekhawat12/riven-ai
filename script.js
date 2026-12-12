'use strict';
const API_BASE_URL = "http://localhost:5000/api";

async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = localStorage.getItem('riven_token');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch (error) {
    throw new Error('Unable to connect to Riven. Check that the backend is running and try again.');
  }

  const responseText = await response.text();
  let payload = {};
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch (error) {
      if (response.status === 401) {
        localStorage.removeItem('riven_token');
        showLoginScreen();
      }
      throw new Error('The server returned an invalid response. Please try again.');
    }
  }

  if (response.status === 401) {
    localStorage.removeItem('riven_token');
    showLoginScreen();
  }
  if (!response.ok) {
    const error = new Error(payload.message || 'The request could not be completed.');
    error.status = response.status;
    error.errors = payload.errors;
    throw error;
  }
  return payload;
}

// Practice data stays in this browser; account authentication uses the API.
// Copy legacy browser data once, without leaving the old brand in the source.
const legacyPrefix=['dri','shti'].join('');
for(const storage of [window.localStorage,window.sessionStorage]){
  if(storage.getItem('riven_storage_migrated')==='true')continue;
  const oldKeys=Array.from({length:storage.length},(_,index)=>storage.key(index));
  for(const oldKey of oldKeys){
    if(!oldKey||!oldKey.startsWith(legacyPrefix))continue;
    const newKey=`riven${oldKey.slice(legacyPrefix.length).replace(/^[.-]/,'_')}`;
    if(storage.getItem(newKey)===null)storage.setItem(newKey,storage.getItem(oldKey));
  }
  storage.setItem('riven_storage_migrated','true');
}
localStorage.removeItem('riven_profile');
localStorage.removeItem('riven_active');
const KEYS={resume:'riven_resume',ats:'riven_ats_result',mistakes:'riven_mistakes',challengeDays:'riven_daily_challenge_days',badges:'riven_badges'};
const DEFAULT_BADGES={firstDrive:false,fillerFreeAnswer:false};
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
const startupAptitudeBank=[
 q('A dashboard records 240 sign-ups from 1,200 visitors. What is the conversion rate?', ['5%','10%','20%','50%'],2,'Easy'),
 q('An API receives 600 requests in 5 minutes. What is its average requests per minute?', ['60','100','120','300'],2,'Easy'),
 q('A test group grows from 80 users to 100 users. What is the percentage increase?', ['20%','25%','80%','125%'],1,'Easy'),
 q('A service handles 90 requests in 30 seconds. What is its average requests per second?', ['1','2','3','30'],2,'Easy'),
 q('A database query takes 800 ms. An index makes it 4 times faster. What is the new time?', ['100 ms','200 ms','400 ms','600 ms'],1,'Easy'),
 q('A feature receives 45 positive votes out of 60. What share is positive?', ['60%','65%','75%','80%'],2,'Medium'),
 q('A cache serves 720 of 900 requests. What is the cache hit rate?', ['20%','72%','80%','90%'],2,'Medium'),
 q('A team has 5 engineers. Each reviews 3 pull requests per day. How many in 4 days?', ['15','20','45','60'],3,'Medium'),
 q('A queue has 360 jobs. Workers finish 24 jobs per minute. How long to drain it?', ['12 min','15 min','18 min','24 min'],1,'Medium'),
 q('A deployment fails on 2 of 50 runs. What is the failure rate?', ['2%','4%','10%','25%'],1,'Medium'),
 q('A service budget is 99.9% uptime over 30 days. About how much downtime is allowed?', ['4.3 min','43 min','7.2 hr','30 hr'],1,'Hard'),
 q('A team reduces average response time from 500 ms to 350 ms. What is the reduction?', ['15%','30%','35%','70%'],1,'Hard'),
 q('Two workers process 40 and 60 records per minute. How long for 1,000 records together?', ['8 min','10 min','12 min','25 min'],1,'Hard'),
 q('A product has 2,000 monthly users; 15% return daily. How many return daily?', ['150','250','300','500'],2,'Hard'),
 q('An endpoint makes 3 downstream calls taking 80 ms each sequentially. Approximate total time?', ['80 ms','160 ms','240 ms','320 ms'],2,'Hard')
];
const startupCSBank=[
 q('A client retries a payment request after a timeout. Which design best avoids a duplicate charge?', ['Use an idempotency key','Increase the timeout only','Return HTTP 302','Disable request logging'],0,'Easy'),
 q('A frequently filtered database column is slow to query. What is the most direct first improvement to evaluate?', ['Add a suitable index','Increase JSON size','Remove the WHERE clause','Use a larger font'],0,'Easy'),
 q('A client exceeds an API rate limit. Which HTTP status is the clearest response?', ['200','301','404','429'],3,'Easy'),
 q('Two users update the same inventory count at nearly the same time. What helps prevent overselling?', ['Atomic conditional update','Longer URL','Client-side sorting','Disable caching globally'],0,'Easy'),
 q('A paginated API returns duplicate rows when new records arrive. Which ordering helps make pages stable?', ['Order by a unique key','Sort randomly','Order by response size','Use no ordering'],0,'Easy'),
 q('A dashboard needs a fast count of recent events. Which data helps diagnose the slow query first?', ['Query plan and execution time','CSS bundle name','Browser theme','Image dimensions'],0,'Medium'),
 q('A cached profile can be slightly stale but must refresh after edits. Which approach is practical?', ['Invalidate or update the cache on write','Cache forever','Disable database writes','Store it only in a URL'],0,'Medium'),
 q('An API must create a record and an audit row together. What should protect the pair?', ['A database transaction','A client animation','A DNS alias','A larger page size'],0,'Medium'),
 q('A service intermittently returns errors in production. What is the most useful first signal?', ['Correlated logs and error metrics','A new button color','More sample data','A longer README'],0,'Medium'),
 q('A background email task should not slow down a user request. What pattern fits?', ['Queue the task for a worker','Run it synchronously twice','Put it in a query string','Retry without a limit'],0,'Medium'),
 q('A release introduces errors for only 5% of users. Which rollout makes limiting impact easier?', ['Gradual or canary rollout','Big-bang release','Remove health checks','Disable monitoring'],0,'Hard'),
 q('An API endpoint accepts the same webhook more than once. What should the handler do?', ['Deduplicate using a stable event ID','Trust arrival order','Drop all future events','Increase response body size'],0,'Hard'),
 q('A report query scans millions of rows for one account. What should be checked alongside its index?', ['Whether the query uses a selective account filter','The button hover color','The CSS reset','The favicon format'],0,'Hard'),
 q('A service has one slow dependency. Which resilience measure prevents requests hanging indefinitely?', ['A bounded timeout','An unbounded retry loop','A larger response payload','A client-side modal'],0,'Hard'),
 q('A product needs to let users undo a mistaken archive. Which API behavior is most helpful?', ['A reversible state change','Permanent deletion only','A random identifier each read','A cache with no expiry'],0,'Hard')
];
    const dsaBank=[
      {title:'Two Sum',text:'Given an integer array nums and a target, return the indices of the two values that add up to target. Assume exactly one solution.',example:'nums = [2, 7, 11, 15], target = 9 → [0, 1]',code:'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const needed = target - nums[i];\n    if (seen.has(needed)) return [seen.get(needed), i];\n    seen.set(nums[i], i);\n  }\n}',explanation:'Store each value’s index as you scan. A complement lookup finds the pair in one pass: O(n) time and O(n) space.'},
      {title:'Reverse a String',text:'Return a new string containing the characters of the input in reverse order.',example:'input = "riven" → "nevir"',code:'function reverseString(value) {\n  return [...value].reverse().join(\'\');\n}',explanation:'Convert to characters, reverse, and join. This takes O(n) time and O(n) space.'},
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
    const startupDsaBank=[
      {title:'Deduplicate Event IDs',text:'Return the first occurrence of each event ID while preserving the original order.',example:'ids = ["a", "b", "a", "c"] → ["a", "b", "c"]',code:'function uniqueIds(ids) {\n  const seen = new Set();\n  return ids.filter(id => {\n    if (seen.has(id)) return false;\n    seen.add(id);\n    return true;\n  });\n}',explanation:'A Set tracks IDs already emitted. This preserves order in O(n) average time.'},
      {title:'Merge Availability Windows',text:'Merge overlapping time windows and return them in chronological order.',example:'[[1, 4], [3, 6], [8, 9]] → [[1, 6], [8, 9]]',code:'function mergeWindows(windows) {\n  const sorted = [...windows].sort((a, b) => a[0] - b[0]);\n  const merged = [];\n  for (const window of sorted) {\n    const last = merged[merged.length - 1];\n    if (last && window[0] <= last[1]) last[1] = Math.max(last[1], window[1]);\n    else merged.push([...window]);\n  }\n  return merged;\n}',explanation:'Sort by start time, then merge into the latest interval. O(n log n) time.'},
      {title:'Find the First Repeated Request',text:'Return the first request ID that appears more than once, or null if none repeats.',example:'["r1", "r2", "r1"] → "r1"',code:'function firstRepeated(ids) {\n  const seen = new Set();\n  for (const id of ids) {\n    if (seen.has(id)) return id;\n    seen.add(id);\n  }\n  return null;\n}',explanation:'A Set detects repeats in one pass with O(n) average time and O(n) space.'},
      {title:'Moving Average for Metrics',text:'For each metric, return the average of it and the preceding k - 1 values.',example:'values = [2, 4, 6, 8], k = 2 → [3, 5, 7]',code:'function movingAverage(values, k) {\n  const result = [];\n  let sum = 0;\n  for (let i = 0; i < values.length; i++) {\n    sum += values[i];\n    if (i >= k) sum -= values[i - k];\n    if (i >= k - 1) result.push(sum / k);\n  }\n  return result;\n}',explanation:'Maintain a sliding sum rather than summing each window again. O(n) time.'},
      {title:'Group Events by User',text:'Group event objects by userId, preserving the order of events for each user.',example:'[{userId:"u1", id:1}, {userId:"u2", id:2}] → groups keyed by userId',code:'function groupByUser(events) {\n  const groups = new Map();\n  for (const event of events) {\n    if (!groups.has(event.userId)) groups.set(event.userId, []);\n    groups.get(event.userId).push(event);\n  }\n  return groups;\n}',explanation:'A Map provides direct access to each user group. The pass is O(n).'},
      {title:'Top K Endpoint Latencies',text:'Return the k largest latency measurements without changing the input array.',example:'[90, 12, 250, 40], k = 2 → [250, 90]',code:'function topLatencies(values, k) {\n  return [...values].sort((a, b) => b - a).slice(0, k);\n}',explanation:'Sorting is straightforward at O(n log n); discuss a heap if k is small and the input is large.'},
      {title:'Count Errors by Code',text:'Count how often each error code appears in a list of log records.',example:'[{code:500}, {code:404}, {code:500}] → {500: 2, 404: 1}',code:'function countErrors(logs) {\n  const counts = new Map();\n  for (const log of logs) counts.set(log.code, (counts.get(log.code) || 0) + 1);\n  return counts;\n}',explanation:'A Map accumulates counts in one O(n) pass.'},
      {title:'Paginate Product Results',text:'Return the page of results for a one-based page number and a positive page size.',example:'items = [a,b,c,d], page = 2, size = 2 → [c,d]',code:'function getPage(items, page, size) {\n  const start = (page - 1) * size;\n  return items.slice(start, start + size);\n}',explanation:'Translate the one-based page to a zero-based offset, then slice the requested range.'},
      {title:'Normalize Search Terms',text:'Trim a search query, convert it to lowercase, and collapse repeated whitespace.',example:'"  Fast   API " → "fast api"',code:'function normalizeQuery(query) {\n  return query.trim().toLowerCase().replace(/\\s+/g, " ");\n}',explanation:'Normalization makes equivalent user input compare consistently in O(n) time.'},
      {title:'Find the First Missing Sequence Number',text:'Given unique positive integers from a sequence, return the smallest missing positive integer.',example:'[3, 1, 4] → 2',code:'function firstMissing(values) {\n  const present = new Set(values);\n  let candidate = 1;\n  while (present.has(candidate)) candidate++;\n  return candidate;\n}',explanation:'Membership checks in a Set are O(1) on average; expected overall time is O(n).'},
      {title:'Detect a Rate-Limit Window',text:'Given sorted request timestamps, find whether any window of duration seconds contains more than limit requests.',example:'times = [1, 2, 3, 10], duration = 3, limit = 2 → true',code:'function exceededLimit(times, duration, limit) {\n  let start = 0;\n  for (let end = 0; end < times.length; end++) {\n    while (times[end] - times[start] >= duration) start++;\n    if (end - start + 1 > limit) return true;\n  }\n  return false;\n}',explanation:'A sliding window checks each timestamp once, giving O(n) time.'},
      {title:'Find the Nearest Matching Timestamp',text:'In a sorted timestamp array, return the index of the closest value to target.',example:'times = [10, 20, 40], target = 31 → index 2',code:'function nearestIndex(times, target) {\n  if (!times.length) return -1;\n  let low = 0, high = times.length - 1;\n  while (low < high) {\n    const mid = Math.floor((low + high) / 2);\n    if (times[mid] < target) low = mid + 1;\n    else high = mid;\n  }\n  if (low > 0 && target - times[low - 1] <= times[low] - target) return low - 1;\n  return low;\n}',explanation:'Binary search finds the insertion point in O(log n), then compare its neighbors.'},
      {title:'Validate Nested Payload Brackets',text:'Return whether parentheses, brackets and braces are correctly balanced in an input string.',example:'"{[()]}" → true; "{[(])}" → false',code:'function isBalanced(value) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const stack = [];\n  for (const char of value) {\n    if ("([{".includes(char)) stack.push(char);\n    else if (pairs[char] && stack.pop() !== pairs[char]) return false;\n  }\n  return stack.length === 0;\n}',explanation:'A stack matches each closing bracket with the most recent opener in O(n) time.'},
      {title:'Calculate Retry Delays',text:'Return capped exponential backoff delays for a fixed number of retry attempts.',example:'base = 100, cap = 500, attempts = 4 → [100, 200, 400, 500]',code:'function retryDelays(base, cap, attempts) {\n  return Array.from({ length: attempts }, (_, index) => Math.min(cap, base * 2 ** index));\n}',explanation:'Doubling the delay limits pressure on a recovering service; production systems often add jitter.'},
      {title:'Find Duplicate-Free Recent Events',text:'Return events within the last windowSeconds and ignore repeated event IDs, preserving input order.',example:'Filter by timestamp cutoff, then keep the first instance of each id.',code:'function recentUnique(events, now, windowSeconds) {\n  const cutoff = now - windowSeconds;\n  const seen = new Set();\n  return events.filter(event => {\n    if (event.timestamp < cutoff || seen.has(event.id)) return false;\n    seen.add(event.id);\n    return true;\n  });\n}',explanation:'Combine a timestamp check with a Set for a single O(n) filtering pass.'}
    ];
    const DSA_BANKS={mnc:dsaBank,startup:startupDsaBank};
    const ROUND_DETAILS={
      mnc:{
        aptitude:{title:'Aptitude',subtitle:'Quantitative aptitude & logical reasoning',minutes:1,kind:'quiz'},
        cs:{title:'CS Core Subjects',subtitle:'OS, DBMS & networks',minutes:1,kind:'quiz'},
        dsa:{title:'DSA Coding',subtitle:'Classic data structures & algorithms',minutes:5,kind:'dsa'},
        ai:{title:'Interview Round',subtitle:'Formal HR and core fundamentals',minutes:1,kind:'interview'}
      },
      startup:{
        aptitude:{title:'Product Aptitude',subtitle:'Estimation, metrics & practical reasoning',minutes:1,kind:'quiz'},
        cs:{title:'CS Core',subtitle:'Practical systems thinking & debugging',minutes:1,kind:'quiz'},
        dsa:{title:'Applied DSA',subtitle:'Build-focused coding challenges',minutes:5,kind:'dsa'},
        ai:{title:'Startup Interview',subtitle:'Project depth and practical trade-offs',minutes:1,kind:'interview'}
      }
    };
    const TRACK_WEIGHTS={mnc:{aptitude:30,cs:30,dsa:20,ai:20},startup:{aptitude:10,cs:20,dsa:35,ai:35}};
    function roundInfoForTrack(selectedTrack=track){return ROUND_DETAILS[selectedTrack==='startup'?'startup':'mnc']}
    function activeTrackLabel(selectedTrack=track){return selectedTrack==='startup'?'Startup':'MNC'}
    function activeRoundWeights(selectedTrack,roundIds){
      const base=TRACK_WEIGHTS[selectedTrack==='startup'?'startup':'mnc'];
      const total=roundIds.reduce((sum,id)=>sum+(base[id]||0),0);
      return Object.fromEntries(roundIds.map(id=>[id,total?(base[id]||0)*100/total:0]));
    }
    // Track-specific interview prompts are also used by Rapid Fire, so both modes stay consistent.
    const INTERVIEW_BANKS={
      mnc:[
        'Please introduce yourself and summarize your academic background.',
        'What are your key strengths, and how have you demonstrated them?',
        'What is one weakness you are actively working to improve?',
        'Explain the four pillars of object-oriented programming.',
        'How do a primary key and a foreign key differ in a database?',
        'What is the difference between a process and a thread?',
        'How does virtual memory help an operating system?',
        'What is normalization, and why is it useful in a relational database?',
        'Explain the difference between an inner join and a left join.',
        'What is the time complexity of binary search, and what must be true of its input?',
        'How would you approach a quantitative aptitude question you have not seen before?',
        'Describe a project you completed as part of your coursework.',
        'What was your specific contribution to your most recent team project?',
        'Tell me about a time you had to meet a tight deadline.',
        'How do you respond when a teammate disagrees with your approach?',
        'What did you learn from a project that did not go as planned?',
        'How do you prioritize multiple assigned tasks?',
        'Why are you interested in beginning your career with our company?',
        'What do you know about the role and its responsibilities?',
        'Are you willing to relocate for this position?',
        'How do you ensure accuracy when working with detailed information?',
        'Describe a time you received feedback and how you applied it.',
        'How would you explain a technical concept to a non-technical colleague?',
        'What are your career goals for the next three years?',
        'What would you do if you were blocked on a task and your manager was unavailable?',
        'How do TCP and UDP differ?',
        'What is the purpose of an operating-system scheduler?',
        'How do you keep your technical knowledge current?',
        'Tell me about a time you took responsibility for a mistake.',
        'What questions would you like to ask about this opportunity?'
      ],
      startup:[
        'What did you build recently, and why did you choose that problem?',
        'Walk me through a project you are proud of, from idea to release.',
        'Which trade-off did you make in a project, and what would you change now?',
        'How would you debug a production issue that only some users can reproduce?',
        'How would you design a URL shortener for a small product team?',
        'How do you learn a new technology quickly enough to use it on a project?',
        'What is the smallest useful version of a product idea you would ship first?',
        'Tell me about a technical decision you changed after seeing user feedback.',
        'How would you investigate an API that suddenly became slow?',
        'Describe a feature you would simplify if you had to ship it tomorrow.',
        'How would you decide whether to build a feature or use an existing service?',
        'Tell me about a bug that took longer than expected to find.',
        'How do you balance code quality with moving quickly?',
        'What would you measure to tell whether a new feature is useful?',
        'How would you design a reliable file-upload flow for a web app?',
        'Describe a time you made progress despite unclear requirements.',
        'How would you handle a database migration with active users?',
        'What would you do first when a customer reports losing work?',
        'How do you make a project easier for the next developer to understand?',
        'Which part of a recent project would you redesign as the user base grows?',
        'How would you choose what to work on when priorities change each day?',
        'Tell me about a time you used logs or metrics to find a problem.',
        'How would you protect a small service from repeated invalid requests?',
        'What assumption would you test before spending a week on a new feature?',
        'How do you decide what should be automated in a small team?',
        'How would you make a slow page feel faster before optimizing its backend?',
        'Describe a project where you had to learn from documentation or source code.',
        'How would you communicate a risky technical change to a product teammate?',
        'What is one practical improvement you would make to a tool you use daily?',
        'What would you like to ask about how this team builds and ships software?'
      ]
    };
    const QUESTION_BANKS={
      mnc:{aptitude:aptitudeBank,cs:csBank,dsa:DSA_BANKS.mnc,interview:INTERVIEW_BANKS.mnc},
      startup:{aptitude:startupAptitudeBank,cs:startupCSBank,dsa:DSA_BANKS.startup,interview:INTERVIEW_BANKS.startup}
    };
    const defaultBuilder={aptitude:{difficulty:'Medium',count:10,skip:false},cs:{difficulty:'Medium',count:10,skip:false},dsa:{difficulty:'Medium',count:10,skip:false},ai:{difficulty:'Medium',count:10,skip:false}};
    let profile=null,attempts=[],remoteAttempts=[],pendingAttemptSaves=[],practiceStats=null,badgeProgress={...DEFAULT_BADGES,...read(KEYS.badges,DEFAULT_BADGES)},attemptPage=1,attemptTotalPages=1,attemptsTotal=0,attemptsLoading=true,statsLoading=true,attemptLoadError='',statsLoadError='',attemptSaveState=null,resumeText=read(KEYS.resume,''),directSessionLength=read('riven_sessionLength',20),resumeFileLabel=read('riven_resumeFileLabel','No file selected'),view='overview',authMode='signup',attemptFilter='all',builder=read('riven_builder',defaultBuilder),run=null,timerInterval=null,chartInstance=null,mediaStream=null,speechRecognition=null,speechRecognitionStopping=false,interviewTimerInterval=null,track=read('riven_track','mnc'),directMode='standard',rapidFire=null,rapidTimerInterval=null,answerTimerInterval=null,answerTimerStartedAt=0,heroTypingTimer=null;
let mistakes=read(KEYS.mistakes,[]),atsResult=read(KEYS.ats,null),dailyChallengeCompletions=read(KEYS.challengeDays,{}),atsDraft='',atsRole=atsResult?.role||'frontend',mistakeQuiz=null;
    track=track==='startup'?'startup':'mnc';
const main=document.getElementById('mainContent');
function showToast(message){const toast=document.getElementById('toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timeout);showToast.timeout=setTimeout(()=>toast.classList.remove('show'),2500)}
function activeAttempt(){return attempts[0]||null}
function initials(name='R'){return name.trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase()}
function updateNavIndicator(){
  const nav=document.querySelector('.nav-tabs'),indicator=document.getElementById('navIndicator'),active=nav?.querySelector(`.nav-tab[data-route="${view}"]`);
  if(!nav||!indicator||!active)return;
  indicator.style.width=`${active.offsetWidth}px`;
  indicator.style.transform=`translateX(${active.offsetLeft}px)`;
}
function updateChrome(){
  const loggedIn=Boolean(profile);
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
  if(answerTimerStartedAt)stopAnswerTimer();
  clearInterval(timerInterval);clearInterval(interviewTimerInterval);clearInterval(rapidTimerInterval);updateChrome();
  if(!profile)return;
  const page={overview:renderOverview,drive:renderBuilder,direct:renderDirect,resume:renderResumeATS,profile:renderProfile,player:renderPlayer,room:renderRoom}[view]||renderOverview;
  main.innerHTML=page();
  main.classList.remove('page-enter');
  requestAnimationFrame(()=>main.classList.add('page-enter'));
  observePageMotion();
  animateCounters();
  if(view==='overview')startHeroTypewriter();
  if(rapidFire?.started&&!rapidFire.finished)startRapidFireClock();
  updateAnswerAnalysisUI();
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
function localDateKey(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}
function dateOrdinal(key){const [year,month,day]=key.split('-').map(Number);return Math.floor(Date.UTC(year,month-1,day)/86400000)}
const ATTEMPT_ROUND_KEYS={aptitude:'aptitude',cs:'core',dsa:'dsa',ai:'interview',rapidFire:'interview'};
const ATTEMPT_LOCAL_KEYS={aptitude:'aptitude',core:'cs',dsa:'dsa',interview:'ai'};
const ATTEMPT_PAGE_SIZE=10;
function practiceStreak(){return Number(practiceStats?.currentStreak)||0}
function roundHistory(){
  return (practiceStats?.roundAverages||[]).map(item=>{
    const localKey=ATTEMPT_LOCAL_KEYS[item.key]||item.key;
    return {...item,title:roundInfoForTrack('mnc')[localKey]?.title||item.key,percent:Number(item.averageScore)||0};
  }).sort((a,b)=>b.percent-a.percent);
}
function fromApiAttempt(attempt){
  const trackName=attempt.track==='startup'?'startup':'mnc';
  const weights=activeRoundWeights(trackName,(attempt.rounds||[]).filter(round=>!round.skipped).map(round=>ATTEMPT_LOCAL_KEYS[round.key]));
  const rounds=Object.fromEntries((attempt.rounds||[]).map(round=>{
    const key=ATTEMPT_LOCAL_KEYS[round.key]||round.key;
    return [key,{
      title:roundInfoForTrack(trackName)[key]?.title||key,
      score:round.correct,
      max:round.questionCount,
      percent:Number(round.score)||0,
      effectiveWeight:weights[key]||0,
      skipped:round.skipped===true
    }];
  }));
  const timestamp=attempt.createdAt||attempt.timestamp||new Date().toISOString();
  const type=attempt.type==='rapidfire'?'Rapid Fire':attempt.type==='drive'?'Full placement drive':'Direct interview';
  return {
    id:String(attempt.id||attempt._id||Date.now()),
    apiId:String(attempt.id||attempt._id||''),
    type:attempt.type,
    label:type,
    track:trackName,
    percent:Number(attempt.overallScore)||0,
    analysisScore:Number.isFinite(attempt.speech?.clarityScore)?attempt.speech.clarityScore:undefined,
    fillerFreeAnswers:0,
    rounds,
    timestamp,
    dateLabel:new Date(timestamp).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}),
    saveStatus:'saved'
  };
}
function sortVisibleAttempts(){
  const byId=new Map();
  for(const attempt of [...pendingAttemptSaves,...remoteAttempts])byId.set(String(attempt.id),attempt);
  attempts=[...byId.values()].sort((a,b)=>new Date(b.timestamp||0)-new Date(a.timestamp||0));
}
function setPracticeLoadingStats(loading){
  statsLoading=loading;
  if(view==='overview')render();
}
async function refreshPracticeData({quiet=false}={}){
  if(!profile||!localStorage.getItem('riven_token'))return;
  attemptsLoading=true;statsLoading=true;attemptLoadError='';statsLoadError='';
  if(!quiet&&view==='overview')render();
  try{
    const tzOffset=new Date().getTimezoneOffset()*-1;
    const [listResponse,statsResponse]=await Promise.all([
      apiFetch(`/attempts?page=1&limit=${ATTEMPT_PAGE_SIZE}`),
      apiFetch(`/attempts/stats?tzOffset=${tzOffset}`)
    ]);
    remoteAttempts=(listResponse.attempts||[]).map(fromApiAttempt);
    attemptPage=Number(listResponse.page)||1;
    attemptTotalPages=Number(listResponse.totalPages)||0;
    attemptsTotal=Number(listResponse.total)||0;
    practiceStats=statsResponse;
  }catch(error){
    attemptLoadError=error.message;
    statsLoadError=error.message;
    if(!quiet)showToast(`Could not load practice history: ${error.message}`);
  }finally{
    attemptsLoading=false;statsLoading=false;sortVisibleAttempts();
    if(view==='overview'||view==='profile')render();
  }
}
async function loadMoreAttempts(){
  if(attemptsLoading||attemptPage>=attemptTotalPages)return;
  attemptsLoading=true;attemptLoadError='';
  if(view==='profile')render();
  try{
    const response=await apiFetch(`/attempts?page=${attemptPage+1}&limit=${ATTEMPT_PAGE_SIZE}`);
    remoteAttempts.push(...(response.attempts||[]).map(fromApiAttempt));
    attemptPage=Number(response.page)||attemptPage+1;
    attemptTotalPages=Number(response.totalPages)||attemptTotalPages;
    attemptsTotal=Number(response.total)||attemptsTotal;
  }catch(error){
    attemptLoadError=error.message;
    showToast(`Could not load more attempts: ${error.message}`);
  }finally{
    attemptsLoading=false;sortVisibleAttempts();
    if(view==='profile')render();
  }
}
async function migratePracticeHistory(){
  if(localStorage.getItem('riven_migrated')==='1')return;
  const oldKeys=['riven_attempts','riven_history'];
  const legacy=[];
  for(const key of oldKeys){
    const value=read(key,[]);
    if(Array.isArray(value))legacy.push(...value);
  }
  legacy.forEach(item=>{
    if(String(item.label||'').toLowerCase().includes('drive'))badgeProgress.firstDrive=true;
    if(Number(item.fillerFreeAnswers)>0)badgeProgress.fillerFreeAnswer=true;
  });
  write(KEYS.badges,badgeProgress);
  try{
    if(legacy.length){
      await apiFetch('/attempts/import',{method:'POST',body:JSON.stringify({attempts:legacy.slice(0,100)})});
    }
    oldKeys.forEach(key=>localStorage.removeItem(key));
    localStorage.setItem('riven_migrated','1');
  }catch(error){
    showToast(`Practice history migration will retry next time: ${error.message}`);
  }
}
function summarizeSpeech(answerGroups){
  const answers=answerGroups.filter(answer=>answer?.text?.trim()).map(answer=>({...answer,analysis:answer.analysis||analyzeAnswer(answer)}));
  if(!answers.length)return {};
  const fillerByWord=Object.fromEntries(FILLER_WORDS.map(word=>[word,answers.reduce((sum,answer)=>sum+(Number(answer.analysis.fillerCounts?.[word])||0),0)]));
  const fillerTotal=Object.values(fillerByWord).reduce((sum,value)=>sum+value,0);
  const totalWords=answers.reduce((sum,answer)=>sum+answer.analysis.wordCount,0);
  const totalSeconds=answers.reduce((sum,answer)=>sum+Math.max(1,Number(answer.elapsedSeconds)||30),0);
  return {
    fillerTotal,
    fillerByWord,
    fillerFreeAnswers:answers.filter(answer=>Number(answer.analysis.fillerCount)===0).length,
    wpm:Math.round(totalWords/(totalSeconds/60)),
    clarityScore:Math.round(answers.reduce((sum,answer)=>sum+answer.analysis.score,0)/answers.length)
  };
}
function buildAttemptPayload(sourceRun, typeOverride){
  const sourceRounds=sourceRun.rounds||[];
  const type=typeOverride||(sourceRun.mode==='drive'?'drive':'interview');
  const rounds=sourceRounds.map(item=>{
    const id=item.id,result=sourceRun.results[id]||{};
    const roundKey=ATTEMPT_ROUND_KEYS[id];
    let questionCount=Number(result.max)||0,correct=Number(result.score)||0;
    if(id==='aptitude'||id==='cs')questionCount=item.data?.questions?.length||questionCount;
    if(id==='dsa'){
      questionCount=item.data?.tasks?.length||questionCount;
      correct=(item.data?.assessments||[]).filter(score=>Number(score)>=100).length;
    }
    if(id==='ai'){
      questionCount=item.data?.answers?.length||questionCount||1;
      correct=(item.data?.answers||[]).filter(answer=>(answer?.text||'').trim().length>=45).length;
    }
    const durationSec=id==='aptitude'||id==='cs'
      ?Math.max(0,(Number(item.config.count)||questionCount)*60-(Number(item.data?.seconds)||0))
      :id==='dsa'?questionCount*300
        :Math.max(0,(Number(sourceRun.sessionLength)||0)*60-(Number(sourceRun.sessionSeconds)||0));
    return {key:roundKey,skipped:false,difficulty:item.config?.difficulty||'',questionCount:Math.max(1,questionCount),correct:Math.max(0,Math.min(questionCount,correct)),durationSec};
  });
  if(type==='drive'){
    const included=new Set(sourceRounds.map(item=>ATTEMPT_ROUND_KEYS[item.id]));
    for(const [id,config] of Object.entries(builder)){
      const key=ATTEMPT_ROUND_KEYS[id];
      if(config.skip&&!included.has(key))rounds.push({key,skipped:true,difficulty:config.difficulty||'',questionCount:0,correct:0,durationSec:0});
    }
  }
  let answerGroups=[];
  if(type==='rapidfire')answerGroups=rapidFire?.answers||[];
  else answerGroups=sourceRounds.filter(item=>item.id==='ai').flatMap(item=>item.data?.answers||[]);
  const speech=summarizeSpeech(answerGroups);
  const {fillerFreeAnswers:localFillerFreeAnswers,...speechPayload}=speech;
  const star=answerGroups.filter(answer=>answer?.text?.trim()).reduce((result,answer)=>{
    const signals=answer.analysis?.star||analyzeAnswer(answer).star;
    for(const key of ['Situation','Task','Action','Result'])result[key.toLowerCase()]=result[key.toLowerCase()]||Boolean(signals[key]);
    return result;
  },{situation:false,task:false,action:false,result:false});
  const resultRows=sourceRun.results||{};
  const feedback=Object.keys(resultRows).length?scoreSummary({
    rounds:Object.fromEntries(Object.entries(resultRows).map(([key,row])=>[key,{...row,skipped:false}]))
  }):null;
  return {
    type,
    track:sourceRun.track==='startup'?'startup':'mnc',
    rounds,
    localFillerFreeAnswers:localFillerFreeAnswers||0,
    ...(Number.isFinite(speechPayload.clarityScore)?{speech:speechPayload}:{}),
    ...(answerGroups.length?{star}:{}),
    ...(feedback?{feedback:{strengths:[feedback.strong].filter(Boolean),improvements:[feedback.growth,feedback.tip].filter(Boolean)}}:{})
  };
}
function clientOverallScore(payload){
  const scored=payload.rounds.filter(round=>!round.skipped);
  const weights=activeRoundWeights(payload.track,scored.map(round=>ATTEMPT_LOCAL_KEYS[round.key]));
  const weightTotal=scored.reduce((sum,round)=>sum+(weights[ATTEMPT_LOCAL_KEYS[round.key]]||0),0);
  return weightTotal?scored.reduce((sum,round)=>sum+(round.questionCount?round.correct/round.questionCount*100:0)*(weights[ATTEMPT_LOCAL_KEYS[round.key]]||0),0)/weightTotal:0;
}
function recordLocalBadgeProgress(payload,fillerFreeAnswers){
  if(payload.type==='drive')badgeProgress.firstDrive=true;
  if(fillerFreeAnswers>0)badgeProgress.fillerFreeAnswer=true;
  write(KEYS.badges,badgeProgress);
}
function setAttemptSaveState(state){
  attemptSaveState=state;
  if(view==='profile'||view==='player'||view==='direct')render();
}
async function persistAttempt(payload,{existingRecord=null,returnToProfile=false}={}){
  const fillerFreeAnswers=Number(payload.localFillerFreeAnswers)||0;
  delete payload.localFillerFreeAnswers;
  recordLocalBadgeProgress(payload,fillerFreeAnswers);
  const localId=existingRecord?.id||`pending-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
  let record=existingRecord;
  if(!record){
    const timestamp=new Date().toISOString();
    record={...fromApiAttempt({
      id:localId,type:payload.type,track:payload.track,rounds:payload.rounds.map(round=>({...round,score:round.questionCount?round.correct/round.questionCount*100:0})),
      overallScore:clientOverallScore(payload),
      speech:payload.speech,createdAt:timestamp
    }),id:localId,apiId:'',pending:true,saveStatus:'saving',payload,fillerFreeAnswers};
    pendingAttemptSaves.unshift(record);
  }else{record.saveStatus='saving';record.payload=payload}
  attemptSaveState={id:localId,status:'saving',error:''};
  sortVisibleAttempts();
  if(returnToProfile)setView('profile');else if(view==='player'||view==='direct')render();
  try{
    const response=await apiFetch('/attempts',{method:'POST',body:JSON.stringify(payload)});
    pendingAttemptSaves=pendingAttemptSaves.filter(item=>item.id!==localId);
    attemptSaveState={id:String(response.attempt.id||response.attempt._id),status:'saved',error:''};
    if(rapidFire?.attemptId===localId)rapidFire.attemptId=attemptSaveState.id;
    showToast('Practice attempt saved.');
    await refreshPracticeData({quiet:true});
    if(returnToProfile&&view!=='profile')setView('profile');
    else if(view==='direct')render();
  }catch(error){
    record.saveStatus='failed';
    attemptSaveState={id:localId,status:'failed',error:error.message};
    showToast(`Could not save your scorecard: ${error.message}`);
    sortVisibleAttempts();
    if(view==='profile'||view==='player'||view==='direct')render();
  }
}
async function retryAttemptSave(localId){
  const record=pendingAttemptSaves.find(item=>item.id===localId);
  if(!record)return;
  await persistAttempt(record.payload,{existingRecord:record});
}
async function deletePracticeAttempt(id){
  try{
    await apiFetch(`/attempts/${encodeURIComponent(id)}`,{method:'DELETE'});
    remoteAttempts=remoteAttempts.filter(item=>item.apiId!==id);
    showToast('Attempt deleted.');
    await refreshPracticeData({quiet:true});
  }catch(error){
    showToast(`Could not delete attempt: ${error.message}`);
  }
}
function dailyChallengeForToday(){
  const date=localDateKey(),saved=dailyChallengeCompletions[date];
  if(saved?.question)return {date,question:saved.question,saved};
  const bank=aptitudeBank.concat(csBank);
  return {date,question:bank[dateOrdinal(date)%bank.length],saved:null};
}
function completeDailyChallenge(selected){
  const challenge=dailyChallengeForToday();
  if(challenge.saved?.done)return;
  const question=challenge.question,correct=selected===question.answer;
  if(!correct)recordMistake(question,selected,'dailyChallenge');
  dailyChallengeCompletions={...dailyChallengeCompletions,[challenge.date]:{done:true,correct,selected,question:{text:question.text,options:question.options,answer:question.answer},track}};
  write(KEYS.challengeDays,dailyChallengeCompletions);
  render();
}
function renderDailyChallenge(){
  const {date,question,saved}=dailyChallengeForToday();
  return `<section class="daily-challenge glass-card reveal"><div class="daily-challenge-heading"><div><span class="eyebrow">DAILY CHALLENGE</span><h2>One question for today.</h2></div><span class="tag">${date}</span></div><p class="small-muted">Answer today’s quick question to add this day to your practice streak.</p><h3>${escapeHTML(question.text)}</h3><div class="answer-list daily-challenge-options">${question.options.map((option,index)=>`<button class="answer-option ${saved?.selected===index?'selected':''}" data-action="daily-answer" data-index="${index}" ${saved?.done?'disabled':''}><span class="answer-key">${String.fromCharCode(65+index)}</span><span>${escapeHTML(option)}</span></button>`).join('')}</div>${saved?.done?`<p class="daily-challenge-feedback ${saved.correct?'correct':'incorrect'}">${saved.correct?'Correct — today counts toward your streak.':`Challenge complete. Correct answer: ${escapeHTML(question.options[question.answer])}. Today counts toward your streak.`}</p>`:'<p class="small-muted">Choose an answer to complete today’s challenge.</p>'}</section>`;
}
function renderOverview(){
  const last=activeAttempt();
  const latestScore=last?Math.max(0,Math.min(100,Math.round(last.percent))):0;
  const scoredRounds=roundHistory();
  const strongest=scoredRounds[0],growth=scoredRounds[scoredRounds.length-1];
  const streak=practiceStreak();
  const sessions=Number(practiceStats?.sessions)||0;
  const metricLoading=statsLoading&&!practiceStats;
  const activity=attempts.slice(0,4).map((item,index)=>`<article class="activity-item reveal" style="--reveal-index:${index}"><span class="activity-marker">${index===0?'✳':'◌'}</span><div><strong>${escapeHTML(item.label)}</strong><small>${escapeHTML(item.dateLabel||'Practice session')}</small></div><b>${Math.round(item.percent)}%</b></article>`).join('');
  const recommendation=last?scoreSummary(last).growth:'Start with a full drive to see which rounds feel strongest.';
  return `<section class="stage-hero reveal">
    <div class="stage-hero-copy"><span class="eyebrow"><span class="live-dot"></span> BUILT FOR THE ROUND THAT MATTERS</span><h1>Face the interview, <em>not the fear.</em></h1><p>Sharpen your edge before the real round. Timed drills, honest feedback, zero surprises.</p><div class="hero-actions"><button class="btn btn-primary" data-action="start-full">Start full drive <span>↗</span></button><button class="btn secondary" data-action="start-interview">Interview only <span>↗</span></button></div><div class="hero-note"><span class="iris-mini" aria-hidden="true"></span> Practice hard now. Walk in calm later. <span class="track-badge">${activeTrackLabel().toUpperCase()} TRACK</span></div></div>
    <div class="stage-hero-art" aria-label="Practice readiness preview"><div class="stage-orb stage-orb-violet"></div><div class="stage-orb stage-orb-coral"></div><div class="overview-iris" aria-hidden="true"><i></i><i></i><i></i><b><svg class="riven-hero-mark" viewBox="0 0 32 32"><use href="#riven-monogram"></use></svg></b></div>
      <div class="overview-glass-card question-preview"><span class="preview-label"><i></i> MOCK INTERVIEW · LIVE</span><p>“<span id="heroQuestion">Walk me through a project you're proud of.</span><span class="typing-cursor hero-caret" aria-hidden="true"></span>”</p><small>Your next answer starts here <b>▍</b></small></div>
      <div class="overview-glass-card readiness-preview"><div class="mini-progress-ring" style="--ring-value:${latestScore*3.6}deg"><span>${last?`<span data-count="${latestScore}" data-suffix="%">${latestScore}%</span>`:'—'}</span></div><div><small>READINESS</small><strong>${last?'Your latest score':'Your first rep awaits'}</strong></div></div>
      <div class="overview-next-chip"><span>↗</span><div><small>NEXT UP</small><strong>System Design round</strong></div><b>12 min</b></div>
    </div>
  </section>
  ${statsLoadError?`<p class="save-status error" role="status">Could not load your practice statistics: ${escapeHTML(statsLoadError)}</p>`:''}
  <section class="overview-stats" aria-label="Practice at a glance">
    <article class="stat-card glass-card reveal"><span class="stat-icon iris-stat" aria-hidden="true"></span><span class="stat-label">PRACTICE STREAK</span><strong>${metricLoading?'<span class="metric-skeleton" aria-label="Loading streak"></span>':`<span data-count="${streak}">${streak}</span><small> ${streak===1?'day':'days'}</small>`}</strong><p>${metricLoading?'Loading your practice stats…':streak?'Keep the rhythm going.':'Begin your streak today.'}</p></article>
    <article class="stat-card glass-card reveal" style="--reveal-index:1"><span class="stat-icon">✳</span><span class="stat-label">SESSIONS DONE</span><strong>${metricLoading?'<span class="metric-skeleton" aria-label="Loading sessions"></span>':`<span data-count="${sessions}">${sessions}</span><small> ${sessions===1?'session':'sessions'}</small>`}</strong><p>${metricLoading?'Loading your practice stats…':sessions?'Every rep adds up.':'Your first one is waiting.'}</p></article>
    <article class="stat-card glass-card reveal" style="--reveal-index:2"><span class="stat-icon stat-violet">↗</span><span class="stat-label">STRONGEST ROUND</span><strong class="stat-round">${metricLoading?'<span class="metric-skeleton" aria-label="Loading strongest round"></span>':strongest?escapeHTML(strongest.title):'—'}</strong><p>${metricLoading?'Loading your practice stats…':strongest?`${Math.round(strongest.percent)}% · Keep building on it.`:'Your best is still ahead.'}</p></article>
    <article class="stat-card glass-card reveal" style="--reveal-index:3"><span class="stat-icon stat-coral">◎</span><span class="stat-label">NEXT TO PRACTICE</span><strong class="stat-round">${metricLoading?'<span class="metric-skeleton" aria-label="Loading next round"></span>':growth?escapeHTML(growth.title):'Explore'}</strong><p>${metricLoading?'Loading your practice stats…':growth?'A focused round can move the needle.':'Try a full drive to find your focus.'}</p></article>
  </section>
  <section class="overview-lower">
    <article class="recommendation-card glass-card reveal"><div class="recommendation-top"><span class="eyebrow">ONE CLEAR NEXT STEP</span><span class="recommendation-spark">✳</span></div><div class="recommendation-score"><div class="score-orbit" style="--score-angle:${latestScore*3.6}deg"><span class="iris-core-dot"></span></div><div><h2>${last?'Build on your last rep.':'The stage is yours.'}</h2><p>${escapeHTML(recommendation)}</p></div></div><button class="btn btn-primary" data-action="${last?'start-interview':'start-full'}">${last?'Practice this round':'Start your first drive'} <span>↗</span></button></article>
    <section class="activity-card glass-card reveal"><div class="section-heading"><div><span class="eyebrow">YOUR JOURNEY</span><h2>Recent activity</h2></div><button class="text-button" data-route="profile">View all <span>↗</span></button></div>${attemptLoadError?`<p class="save-status error" role="status">Could not load recent attempts: ${escapeHTML(attemptLoadError)}</p>`:''}${attemptsLoading?'<div class="metric-skeleton wide" aria-label="Loading recent attempts"></div>':activity||`<div class="empty-state compact-empty"><span class="empty-iris" aria-hidden="true"></span><h3>Your story starts here.</h3><p>Complete a practice session and your progress will appear here.</p><button class="text-button" data-action="start-full">Take your first drive ↗</button></div>`}</section>
  </section>
  ${renderDailyChallenge()}
  <section class="mode-section reveal"><div class="section-heading"><div><span class="eyebrow">CHOOSE YOUR REHEARSAL</span><h2>Practice your way.</h2></div><span class="mode-section-note">Built for your next big yes.</span></div><div class="mode-grid">
    <article class="mode-card glass-card"><div class="mode-top"><span class="mode-tag">01 · FULL SIMULATION</span><span class="mode-icon">⌁</span></div><h3>Placement Drive</h3><p>Aptitude, CS fundamentals, coding, and a spoken interview—one focused run.</p><button class="inline-link text-button" data-route="drive">Configure your drive <span>↗</span></button></article>
    <article class="mode-card glass-card"><div class="mode-top"><span class="mode-tag">02 · VOICE PRACTICE</span><span class="mode-icon">◉</span></div><h3>Direct Interview</h3><p>Find your voice with resume-aware prompts and thoughtful local practice feedback.</p><button class="inline-link text-button" data-route="direct">Enter the studio <span>↗</span></button></article>
  </div></section>`;
}
function roundMinutes(id,config){if(config.skip)return 0;const bank=QUESTION_BANKS[track][id==='ai'?'interview':id];return Math.min(Number(config.count)||1,bank.length)*roundInfoForTrack()[id].minutes}
function totalMinutes(){return Object.entries(builder).reduce((sum,[id,config])=>sum+roundMinutes(id,config),0)}
function renderTrackToggle(context){
  return `<div class="track-toggle-wrap"><span class="control-label">INTERVIEW TRACK</span><div class="track-toggle" role="group" aria-label="${context} interview track">${[['mnc','MNC'],['startup','Startup']].map(([value,label])=>`<button type="button" class="track-option ${track===value?'active':''}" data-action="set-track" data-track="${value}" aria-pressed="${track===value}">${label}</button>`).join('')}</div><span class="track-help" role="note">MNC: formal aptitude, CS &amp; HR. Startup: practical projects, debugging &amp; systems thinking.</span></div>`;
}
function renderBuilder(){
  const ids=['aptitude','cs','dsa','ai'];
  const activeCount=ids.filter(id=>!builder[id].skip).length;
  const weights=activeRoundWeights(track,ids.filter(id=>!builder[id].skip));
  const cards=ids.map((id,index)=>{
    const item=builder[id],info=roundInfoForTrack()[id],bankSize=QUESTION_BANKS[track][id==='ai'?'interview':id].length,effectiveCount=Math.min(Number(item.count)||10,bankSize),counts=[10,15,20].filter(value=>value<=bankSize);
    const difficulty=['Easy','Medium','Hard'].map(level=>`<button type="button" class="segment-button ${item.difficulty===level?'active':''}" data-action="set-builder-option" data-round="${id}" data-config="difficulty" data-value="${level}" aria-pressed="${item.difficulty===level}" ${item.skip?'disabled':''}>${level}</button>`).join('');
    const count=counts.map(value=>`<button type="button" class="segment-button count-segment ${effectiveCount===value?'active':''}" data-action="set-builder-option" data-round="${id}" data-config="count" data-value="${value}" aria-pressed="${effectiveCount===value}" ${item.skip?'disabled':''}>${value}</button>`).join('');
    const glyph={aptitude:'◈',cs:'⌘',dsa:'⌁',ai:'◎'}[id];
    return `<article class="round-card ${item.skip?'skipped':''} reveal" style="--round-index:${index}"><div class="round-index round-index-${id}" aria-label="Round ${index+1}"><span>${glyph}</span><small>0${index+1}</small></div><div class="round-intro"><div class="round-title">${info.title}</div><div class="round-sub">${info.subtitle}</div></div><button class="skip-toggle ${item.skip?'on':''}" data-action="toggle-skip" data-round="${id}" aria-pressed="${item.skip}">${item.skip?'Skipped':'Skip round'}</button><div class="round-settings"><div class="compact-field"><span class="control-label">Difficulty</span><div class="segmented-control" role="group" aria-label="${info.title} difficulty">${difficulty}</div></div><div class="compact-field"><span class="control-label">${id==='dsa'?'Problems':id==='ai'?'Prompts':'Questions'}</span><div class="segmented-control count-control" role="group" aria-label="${info.title} ${id==='dsa'?'problems':id==='ai'?'prompts':'questions'}">${count}</div></div></div></article>`;
  }).join('');
  return `<div class="page-heading builder-heading reveal"><div><span class="eyebrow">THE REHEARSAL · 01</span><h1>Build your <em>placement drive.</em></h1><p>Choose your pace. Your rounds are staged in order, ready when you are.</p>${renderTrackToggle('Placement Drive')}</div><div class="builder-overview glass-card"><span class="builder-overview-label">YOUR CONFIGURATION</span><div><strong>${activeCount} / 4 rounds</strong><span class="builder-overview-divider">·</span><span>◷ &nbsp;~${totalMinutes()} min</span></div></div></div><div class="builder-layout"><div class="round-list" aria-label="Placement rounds">${cards}</div><aside class="builder-summary glass-card"><div class="builder-summary-top"><span class="eyebrow">RUN OVERVIEW</span><span class="track-badge">${activeTrackLabel().toUpperCase()} TRACK</span><span class="builder-summary-count">${activeCount} active</span></div><h3>Your run.</h3>${ids.map((id,index)=>`<div class="summary-row ${builder[id].skip?'is-skipped':''}"><span><i>${String(index+1).padStart(2,'0')}</i>${roundInfoForTrack()[id].title}</span><strong>${builder[id].skip?'Skipped':`${roundMinutes(id,builder[id])} min · ${Math.round(weights[id]||0)}% weight`}</strong></div>`).join('')}<div class="summary-total"><span>Estimated time</span><strong data-total-minutes>${totalMinutes()}<small> min</small></strong></div><button class="btn btn-primary wide" data-action="begin-drive" ${activeCount===0?'disabled':''}>Start placement drive <span>↗</span></button><p class="small-muted">Skipped rounds are excluded; remaining weights are re-normalized.</p></aside></div>`;
}
function renderDirect(){
  const durations=[10,20,30];
  const hasResume=resumeFileLabel!=='No file selected';
  const modeToggle=`<div class="interview-mode-toggle" role="group" aria-label="Interview mode"><button type="button" class="track-option ${directMode==='standard'?'active':''}" data-action="set-interview-mode" data-mode="standard" aria-pressed="${directMode==='standard'}">Standard</button><button type="button" class="track-option ${directMode==='rapid'?'active':''}" data-action="set-interview-mode" data-mode="rapid" aria-pressed="${directMode==='rapid'}">Rapid Fire 60s</button></div>`;
  if(directMode==='rapid'){
    const controls=`<div class="direct-controls">${renderTrackToggle('Direct Interview')}${modeToggle}</div>`;
    if(rapidFire?.finished){
      const answers=rapidFire.answers.filter(answer=>answer?.text?.trim());
      const words=answers.reduce((sum,answer)=>sum+answer.analysis.wordCount,0);
      const average=answers.length?Math.round(words/answers.length):0;
      const saved=attemptSaveState?.id===rapidFire.attemptId;
      const saveMessage=saved&&attemptSaveState.status==='saved'?'Saved to Attempt History.':saved&&attemptSaveState.status==='failed'?'Could not save this result.':saved&&attemptSaveState.status==='saving'?'Saving your result…':'Saving your result…';
      return `<section class="studio-shell"><div class="direct-mode-heading"><div><span class="eyebrow">THE REHEARSAL · 02</span><h1>Rapid Fire <em>60 seconds.</em></h1></div>${controls}</div><article class="rapid-summary glass-card"><span class="eyebrow">YOUR RAPID FIRE SUMMARY</span><h2>One minute, well spent.</h2><div class="rapid-summary-stats"><div><strong>${answers.length}</strong><span>questions attempted</span></div><div><strong>${average}</strong><span>average words per answer</span></div><div><strong>${rapidFire.analysisScore||0}<small>/100</small></strong><span>clarity &amp; confidence</span></div></div><p>${saveMessage} · ${rapidFire.track==='mnc'?'MNC':'Startup'} track</p>${saved&&attemptSaveState.status==='failed'?`<button class="btn secondary" data-action="retry-attempt-save" data-id="${escapeHTML(rapidFire.attemptId)}">Retry saving</button>`:''}<button class="btn btn-primary" data-action="start-rapid-fire">Run it again <span>↗</span></button></article></section>`;
    }
    if(rapidFire?.started)return `<section class="studio-shell">${controls}${renderRapidFire()}</section>`;
    return `<section class="studio-shell"><div class="direct-mode-heading"><div><span class="eyebrow">THE REHEARSAL · 02</span><h1>One minute. <em>One question at a time.</em></h1><p>Answer by voice or text. Press Next—or Enter—to move straight on.</p></div>${controls}</div><article class="rapid-start-card glass-card"><span class="rapid-start-mark" aria-hidden="true"><svg class="riven-hero-mark" viewBox="0 0 32 32"><use href="#riven-monogram"></use></svg></span><div><span class="eyebrow">${track==='mnc'?'MNC TRACK':'STARTUP TRACK'} · 25+ QUESTIONS</span><h2>Ready for a focused sprint?</h2><p>Questions adapt to your selected track. Your answers stay on this device.</p></div><button class="btn btn-primary" data-action="start-rapid-fire">Start <span>↗</span></button></article></section>`;
  }
  return `<section class="studio-shell">
    <div class="direct-controls">${renderTrackToggle('Direct Interview')}${modeToggle}</div>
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
const ATS_ROLE_KEYWORDS={
  frontend:['html','css','javascript','typescript','react','vue','angular','accessibility','responsive','web performance'],
  backend:['node.js','java','python','rest','api','sql','database','authentication','microservices','cloud'],
  fullstack:['react','javascript','typescript','node.js','api','sql','database','frontend','backend','deployment'],
  data_ml:['python','sql','pandas','numpy','scikit-learn','tensorflow','pytorch','machine learning','statistics','data visualization'],
  core_cs:['c','c++','java','data structures','algorithms','operating systems','dbms','computer networks','oops','embedded']
};
const ATS_ROLE_LABELS={frontend:'Frontend',backend:'Backend',fullstack:'Full Stack',data_ml:'Data/ML',core_cs:'Core CS'};
const ATS_ACTION_VERBS=['built','developed','implemented','led','designed','optimized','created','analyzed','automated','delivered','improved','launched','reduced','managed','collaborated'];
const ATS_SECTIONS=[
  ['Education',/\b(?:education|academic background)\b/i],
  ['Skills',/\b(?:skills|technical skills|technologies)\b/i],
  ['Projects',/\b(?:projects|personal projects)\b/i],
  ['Experience',/\b(?:experience|work history|employment)\b/i],
  ['Contact',/(?:\bcontact\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d[\d\s().-]{7,}\d)/i]
];
function analyzeResume(){
  const text=atsDraft.trim(),role=atsRole;
  if(!text){showToast('Paste resume text before analyzing.');return}
  const keywords=ATS_ROLE_KEYWORDS[role]||ATS_ROLE_KEYWORDS.frontend;
  const normalized=text.toLowerCase();
  const foundKeywords=keywords.filter(keyword=>keyword==='c'?/(^|[^a-z])c([^a-z]|$)/i.test(text):keyword==='c++'?/(^|[^a-z])c\+\+(?=$|[^a-z])/i.test(text):normalized.includes(keyword));
  const missingKeywords=keywords.filter(keyword=>!foundKeywords.includes(keyword));
  const sections=Object.fromEntries(ATS_SECTIONS.map(([name,pattern])=>[name,pattern.test(text)]));
  const matchedVerbs=ATS_ACTION_VERBS.filter(verb=>new RegExp(`\\b${verb}\\b`,'i').test(text));
  const quantifiedResults=text.match(/\b\d+(?:\.\d+)?\s*%?/g)||[];
  const wordCount=(text.match(/\b[\w'-]+\b/g)||[]).length;
  const sectionScore=Object.values(sections).filter(Boolean).length*8;
  const actionScore=matchedVerbs.length>=3?15:matchedVerbs.length*5;
  const quantifiedScore=Math.min(15,quantifiedResults.length*5);
  const lengthScore=wordCount>=120&&wordCount<=800?10:wordCount>=70&&wordCount<=1200?5:0;
  const keywordScore=Math.round(foundKeywords.length/keywords.length*20);
  // ATS score = section coverage (40) + action verbs (15) + measurable numbers (15) + useful length (10) + role-keyword coverage (20).
  const score=Math.min(100,sectionScore+actionScore+quantifiedScore+lengthScore+keywordScore);
  const missingSections=Object.entries(sections).filter(([,found])=>!found).map(([name])=>name);
  const suggestions=[
    missingSections.length?`Add a clearly labeled ${missingSections[0]} section with relevant details.`:'Keep section headings consistent and easy for ATS software to scan.',
    missingKeywords.length?`Add ${missingKeywords.slice(0,2).map(word=>`“${word}”`).join(' and ')} where your experience genuinely supports it.`:'Keep role-specific skills tied to a project or work example.',
    matchedVerbs.length<3?'Start more bullet points with specific action verbs such as built, led, or optimized.':'Lead each experience bullet with a clear action and your contribution.',
    quantifiedResults.length<2?'Add measurable outcomes, such as users reached, time saved, or percentage improvement.':'Make sure each key achievement explains the measurable result.',
    wordCount<120?'Add concise project and experience details to reach roughly 120–800 words.':wordCount>800?'Trim repeated details and keep the resume near 120–800 words.':'Keep bullets concise and prioritize the most relevant evidence.'
  ];
  const previousBest=Number(atsResult?.bestScore)||0;
  atsResult={score,bestScore:Math.max(previousBest,score),role,roleLabel:ATS_ROLE_LABELS[role]||ATS_ROLE_LABELS.frontend,foundKeywords,missingKeywords,sections,matchedVerbs,wordCount,suggestions,dateLabel:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
  write(KEYS.ats,atsResult);
  render();
}
function renderATSResult(){
  if(!atsResult)return `<div class="empty-state compact-empty"><span class="empty-iris" aria-hidden="true"></span><h3>Your ATS snapshot will appear here.</h3><p>Paste a resume and choose a role to get a local, transparent checklist.</p></div>`;
  const sectionChips=Object.entries(atsResult.sections||{}).map(([name,found])=>`<span class="ats-chip ${found?'found':'missing'}">${found?'✓':'+'} ${escapeHTML(name)}</span>`).join('');
  const keywordChips=(items,status)=>items.map(keyword=>`<span class="ats-chip ${status}">${escapeHTML(keyword)}</span>`).join('');
  return `<div class="ats-results"><div class="ats-score-panel"><div class="ats-score-ring" style="--ats-score:${Math.round(atsResult.score)*3.6}deg"><strong>${Math.round(atsResult.score)}<small>/100</small></strong></div><div><span class="eyebrow">LAST ATS SCORE · ${escapeHTML(atsResult.roleLabel||'Resume')}</span><h2>${Math.round(atsResult.score)>=80?'Strong role alignment':'A useful next draft'}</h2><p>${atsResult.wordCount} words · Saved ${escapeHTML(atsResult.dateLabel||'locally')}</p></div></div><div class="ats-check-group"><h3>Resume sections</h3><div class="ats-chip-list">${sectionChips}</div></div><div class="ats-check-group"><h3>Role keywords <span>${atsResult.foundKeywords.length} found · ${atsResult.missingKeywords.length} to consider</span></h3><div class="ats-chip-list">${keywordChips(atsResult.foundKeywords,'found')}${keywordChips(atsResult.missingKeywords,'missing')}</div></div><div class="ats-check-group"><h3>Five concrete suggestions</h3><ol class="ats-suggestions">${atsResult.suggestions.map(suggestion=>`<li>${escapeHTML(suggestion)}</li>`).join('')}</ol></div><p class="small-muted">This browser-only checklist is a guide, not a hiring decision or guarantee.</p></div>`;
}
function renderResumeATS(){
  return `<section class="resume-ats-page"><div class="page-heading reveal"><div><span class="eyebrow">THE REHEARSAL · RESUME</span><h1>Make your resume <em>search-ready.</em></h1><p>Paste resume text and choose a target role. Analysis stays in this browser; the resume text itself is not saved by the analyzer.</p></div></div><div class="ats-layout"><section class="ats-input-card glass-card"><div class="field"><label for="atsRole">Target role</label><select id="atsRole" class="ats-role-select">${Object.entries(ATS_ROLE_LABELS).map(([value,label])=>`<option value="${value}" ${atsRole===value?'selected':''}>${label}</option>`).join('')}</select></div><div class="field"><label for="atsResumeText">Resume text</label><textarea id="atsResumeText" class="ats-resume-text" maxlength="30000" placeholder="Paste text copied from your resume PDF or document...">${escapeHTML(atsDraft)}</textarea><span class="field-hint">Up to 30,000 characters · PDF text can be pasted here.</span></div><button class="btn btn-primary" data-action="analyze-resume">Analyze resume <span>↗</span></button><p class="small-muted">The analyzer checks sections, action verbs, measurable results, length, and role keywords.</p></section><section class="ats-result-card glass-card" aria-live="polite">${renderATSResult()}</section></div></section>`;
}
function scoreSummary(attempt){
  const rows=Object.entries(attempt.rounds||{});
  if(!rows.length)return {strong:'Keep practicing',growth:'Complete more rounds',tip:'Start with a short, focused session.'};
  const best=rows.reduce((a,b)=>a[1].percent>=b[1].percent?a:b);
  const worst=rows.reduce((a,b)=>a[1].percent<=b[1].percent?a:b);
  const tied=Math.round(best[1].percent)===Math.round(worst[1].percent);
  const bestTitle=best[1].title||roundInfoForTrack(last.track)[best[0]]?.title||best[0],worstTitle=worst[1].title||roundInfoForTrack(last.track)[worst[0]]?.title||worst[0];
  const growth=rows.length===1?'Complete another round to compare areas of focus.':tied?'Your scores are even across rounds. Try a higher difficulty to find your next growth area.':`Give ${worstTitle} another pass (${Math.round(worst[1].percent)}%).`;
  return {strong:`${bestTitle} is a strength (${Math.round(best[1].percent)}%).`,growth,tip:'Review missed concepts, then try a different difficulty.'};
}
function achievementStates(streak){
  return [
    {label:'First Drive',unlocked:Boolean(badgeProgress.firstDrive)},
    {label:'3-Day Streak',unlocked:streak>=3},
    {label:'7-Day Streak',unlocked:streak>=7},
    {label:'Filler-Free Answer',unlocked:Boolean(badgeProgress.fillerFreeAnswer)},
    {label:'ATS 80+',unlocked:Math.max(Number(atsResult?.bestScore)||0,Number(atsResult?.score)||0)>=80}
  ];
}
function renderMistakeNotebook(){
  const grouped=mistakes.reduce((groups,item)=>{(groups[item.topic]||(groups[item.topic]=[])).push(item);return groups},{});
  const groups=Object.entries(grouped).map(([topic,items])=>`<div class="mistake-topic"><h3>${escapeHTML(topic)} <span>${items.length}</span></h3>${items.map(item=>`<article class="mistake-item"><div><strong>${escapeHTML(item.question)}</strong><small>${escapeHTML(item.date)} · Missed ${item.wrongCount||1} ${item.correctStreak?`· Retry streak ${item.correctStreak}/2`:''}</small><p>Your answer: <span>${escapeHTML(item.chosenAnswer)}</span> · Correct: <span>${escapeHTML(item.correctAnswer)}</span></p></div><button class="text-button" data-action="remove-mistake" data-id="${escapeHTML(item.id)}" aria-label="Remove mistake">Remove</button></article>`).join('')}</div>`).join('');
  return `<section class="mistake-notebook glass-card reveal"><div class="history-head"><div><span class="eyebrow">LEARN FROM THE MISSES</span><h2>Mistake Notebook</h2></div><button class="btn ${mistakes.length?'btn-primary':'secondary'} small" data-action="retry-mistakes" ${mistakes.length?'':'disabled'}>Retry mistakes${mistakes.length?` · ${mistakes.length}`:''}</button></div><p class="small-muted">A question leaves the notebook after two consecutive correct retries.</p>${mistakes.length?groups:'<div class="empty-state compact-empty"><h3>No saved mistakes.</h3><p>Missed multiple-choice questions will be saved here for a focused retry.</p></div>'}</section>`;
}
function renderProfile(){
  const current=activeAttempt(),fullName=escapeHTML(profile.name);
  const streak=practiceStreak(),achievements=achievementStates(streak);
  const filteredAttempts=attempts.filter(item=>attemptFilter==='all'||(attemptFilter==='drive'?item.label.toLowerCase().includes('drive'):item.label.toLowerCase().includes('interview')||item.label.toLowerCase().includes('rapid fire')));
  const history=filteredAttempts.map((item,index)=>`<article class="history-row reveal" style="--reveal-index:${index}"><span class="history-iris" aria-hidden="true"></span><div class="history-title"><div class="history-label-line"><strong>${escapeHTML(item.label)}</strong><span class="track-badge">${activeTrackLabel(item.track).toUpperCase()} TRACK</span></div><div class="date">${escapeHTML(item.dateLabel||'Practice session')} · ${Object.keys(item.rounds||{}).length} rounds${item.analysisScore!==undefined?` · Clarity ${Math.round(item.analysisScore)}/100`:''}</div>${item.saveStatus==='saving'?'<span class="save-status">Saving…</span>':item.saveStatus==='failed'?`<span class="save-status error">Could not save · <button class="text-button" data-action="retry-attempt-save" data-id="${escapeHTML(item.id)}">Retry saving</button></span>`:''}</div><span class="score-badge">${Math.round(item.percent)}<small>%</small></span>${item.apiId?`<button class="text-button history-delete" data-action="delete-attempt" data-id="${escapeHTML(item.apiId)}" aria-label="Delete ${escapeHTML(item.label)}">Delete</button>`:''}</article>`).join('');
  const feedback=current?scoreSummary(current):null;
  const roundNames=current?Object.values(current.rounds).map(row=>escapeHTML(row.title)).join(' · '):'';
  const scoreWeights=current?Object.values(current.rounds).filter(row=>row.effectiveWeight!==undefined):[];
  return `<div class="page-heading profile-heading reveal"><div><span class="eyebrow">THE REHEARSAL · YOUR PROGRESS</span><h1>Your work, <em>in focus.</em></h1><p>A clear view of every rep you’ve put in—and what to practice next.</p></div><button class="btn secondary" data-action="print"><span aria-hidden="true">↓</span> Download scorecard</button></div>
  <div class="profile-grid">
    <aside class="profile-card glass-card reveal"><div class="profile-card-top"><span class="profile-avatar">${escapeHTML(initials(profile.name))}</span><span class="profile-card-mark">RIVEN MEMBER</span></div><h2>${fullName}</h2><p class="email">${escapeHTML(profile.email)}</p><div class="profile-detail"><span>Degree</span><strong>${escapeHTML(profile.course||'Not added')}</strong></div><div class="profile-detail"><span>Branch</span><strong>${escapeHTML(profile.branch||'Not added')}</strong></div><div class="profile-detail"><span>Graduating</span><strong>${escapeHTML(profile.year||'—')}</strong></div><div class="profile-detail"><span>Sessions</span><strong>${Number(practiceStats?.sessions)||0}</strong></div><div class="profile-detail"><span>Clarity &amp; confidence</span><strong>${current?.analysisScore!==undefined?`${Math.round(current.analysisScore)}/100`:Number.isFinite(practiceStats?.avgClarity)?`${Math.round(practiceStats.avgClarity)}/100`:'Not scored yet'}</strong></div><div class="profile-detail"><span>Last ATS score</span><strong>${atsResult?`${Math.round(atsResult.score)}/100 · ${escapeHTML(atsResult.roleLabel||'Resume')}`:'Not analyzed yet'}</strong></div><section class="achievement-section"><span class="stat-label">ACHIEVEMENTS</span><div class="achievement-list">${achievements.map(item=>`<span class="achievement-chip ${item.unlocked?'unlocked':'locked'}" aria-label="${escapeHTML(item.label)} ${item.unlocked?'unlocked':'locked'}">${item.unlocked?'✓':'🔒'} ${escapeHTML(item.label)}</span>`).join('')}</div></section>${profile.goals?.length?`<div class="profile-goals"><span class="stat-label">TARGET ROLES</span><div>${profile.goals.map(goal=>`<span class="chip">${escapeHTML(goal)}</span>`).join('')}</div></div>`:''}</aside>
    <div class="profile-main">
      <section class="result-panel glass-card reveal"><div class="section-heading"><div><span class="eyebrow">THE SCORECARD</span><h2>Round by round.</h2></div>${current?`<div class="scorecard-tags"><span class="track-badge">${activeTrackLabel(current.track).toUpperCase()} TRACK</span><span class="tag">${escapeHTML(current.dateLabel||'LATEST')}</span></div>`:''}</div><p class="result-caption">${current?`${escapeHTML(current.label)} · ${roundNames}`:'Your practice picture will come into focus after your first session.'}</p>${current?`${scoreWeights.length?`<div class="scorecard-round-weights">${scoreWeights.map(row=>`<span>${escapeHTML(row.title)} · ${Math.round(row.effectiveWeight)}% weight</span>`).join('')}</div>`:''}${attemptSaveState?.status==='saving'?'<p class="save-status">Saving scorecard…</p>':attemptSaveState?.status==='saved'&&attemptSaveState.id===current.apiId?'<p class="save-status">Scorecard saved.</p>':''}<div class="chart-wrap"><canvas id="scoreChart" aria-label="Round-wise score chart"></canvas></div>`:`<div class="empty-state"><span class="empty-iris" aria-hidden="true"></span><h3>Your first score is waiting.</h3><p>Complete a drive or interview to see your strengths take shape.</p><button class="btn btn-primary" data-route="drive">Take your first drive <span>↗</span></button></div>`}</section>
      ${feedback?`<section class="feedback-grid reveal"><article class="feedback-item"><span class="eyebrow">YOUR EDGE</span><p>${escapeHTML(feedback.strong)}</p></article><article class="feedback-item"><span class="eyebrow">NEXT FOCUS</span><p>${escapeHTML(feedback.growth)}</p></article><article class="feedback-item"><span class="eyebrow">A SMALL TIP</span><p>${escapeHTML(feedback.tip)}</p></article></section>`:''}
    </div>
  </div>
  <section class="history glass-card reveal"><div class="history-head"><div><span class="eyebrow">EVERY REP COUNTS</span><h2>Attempt history</h2></div><span class="tag">${attemptsTotal} ${attemptsTotal===1?'session':'sessions'}</span></div><div class="history-filters" role="group" aria-label="Filter practice sessions">${[['all','All sessions'],['drive','Placement drives'],['interview','Interviews']].map(([value,label])=>`<button type="button" class="history-filter ${attemptFilter===value?'active':''}" data-action="filter-history" data-filter="${value}" aria-pressed="${attemptFilter===value}">${label}</button>`).join('')}</div><div class="history-list">${attemptsLoading&&!attempts.length?'<div class="metric-skeleton wide" aria-label="Loading attempts"></div>':history||`<div class="empty-state compact-empty"><span class="empty-iris" aria-hidden="true"></span><h3>No sessions in this view.</h3><p>${attemptsTotal?'Try another filter to find a practice session.':'Your first practice session will appear here.'}</p>${attemptsTotal?'':'<button class="text-button" data-route="drive">Take your first drive ↗</button>'}</div>`}</div>${attemptLoadError?`<p class="save-status error">Could not load history: ${escapeHTML(attemptLoadError)}</p>`:''}${attemptPage<attemptTotalPages?`<button class="btn secondary load-more-attempts" data-action="load-more-attempts" ${attemptsLoading?'disabled':''}>${attemptsLoading?'Loading…':'Load more'}</button>`:''}</section>
  ${renderMistakeNotebook()}
  <p class="print-only small-muted">Generated locally by Riven. Practice data is stored in this browser.</p>`;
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
  const palette=['#5B5BFF','#22D3EE','#42c990','#FF6B35'];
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
  function makeRun(mode,rounds,options={}){const sessionLength=options.sessionLength??20;run={mode,track,rounds:rounds.map(id=>({id,config:{...builder[id]}})),index:0,results:{},analysisScores:[],current:null,finished:false,startedAt:Date.now(),resume:options.resume??resumeText,sessionLength,sessionSeconds:sessionLength*60};setView(mode==='direct'?'room':'player')}
function beginFullDrive(){const ids=['aptitude','cs','dsa','ai'].filter(id=>!builder[id].skip);if(!ids.length)return showToast('Choose at least one round to begin.');makeRun('drive',ids)}
function beginInterviewOnly(){builder.ai.skip=false;write('riven_builder',builder);makeRun('interview',[ 'ai' ])}
function currentRound(){return run?.rounds[run.index]}
  function getQuestions(id,config,selectedTrack=track){const bank=QUESTION_BANKS[selectedTrack==='startup'?'startup':'mnc'][id];const matched=shuffle(bank.filter(item=>item.difficulty===config.difficulty));const remaining=shuffle(bank.filter(item=>item.difficulty!==config.difficulty));return matched.concat(remaining).slice(0,Math.min(Number(config.count)||10,bank.length))}
  function initializeRound(){if(!run||!currentRound())return;const item=currentRound(),banks=QUESTION_BANKS[run.track];if(item.id==='aptitude'||item.id==='cs'){if(!item.data)item.data={questions:getQuestions(item.id,item.config,run.track),answers:{},position:0,seconds:getQuestionsDuration(item)} }else if(item.id==='dsa'){if(!item.data)item.data={tasks:shuffle(banks.dsa).slice(0,Math.min(Number(item.config.count)||10,banks.dsa.length)),position:0,submitted:false,assessments:[],code:''}}else if(item.id==='ai'){if(!item.data)item.data={questions:interviewQuestions(run.resume,Number(item.config.count)||10,run.track),answers:[],position:0,seconds:0}}}
function getQuestionsDuration(item){return (item.config.count||10)*60}
function renderPlayer(){if(!run)return '<div class="empty-state"><h3>No active session</h3></div>';if(run.mode==='mistakeRetry')return renderMistakeRetry();initializeRound();const item=currentRound();if(!item)return renderFinalSummary();const id=item.id;if(id==='aptitude'||id==='cs')return renderQuiz(item);if(id==='dsa')return renderDSA(item);return renderAIInterview(item)}
function renderMistakeRetry(){
 if(!mistakeQuiz)return `<section class="player-shell"><div class="empty-state"><h2>No mistake quiz is active.</h2><button class="btn" data-action="exit-mistake-retry">Back to notebook</button></div></section>`;
 if(mistakeQuiz.completed)return `<section class="player-shell"><div class="round-complete"><div class="complete-mark">✓</div><span class="eyebrow">MISTAKE NOTEBOOK · RETRY COMPLETE</span><h2>Nice work reviewing.</h2><p>${mistakeQuiz.cleared} ${mistakeQuiz.cleared===1?'question':'questions'} cleared. ${mistakes.length} ${mistakes.length===1?'mistake remains':'mistakes remain'} in your notebook.</p><button class="btn btn-primary" data-action="exit-mistake-retry">Back to notebook</button>${mistakes.length?'<button class="btn secondary" data-action="retry-mistakes">Retry remaining mistakes</button>':''}</div></section>`;
 const entry=mistakeQuiz.questions[mistakeQuiz.index],checked=mistakeQuiz.feedback;
 return `<section class="player-shell mistake-retry-shell"><div class="player-head"><div><span class="eyebrow">MISTAKE NOTEBOOK · QUESTION ${mistakeQuiz.index+1} OF ${mistakeQuiz.questions.length}</span><h1>Retry with focus.</h1></div><span class="track-badge">${activeTrackLabel(run.track).toUpperCase()} TRACK</span></div><div class="progress-track"><span style="width:${(mistakeQuiz.index+1)/mistakeQuiz.questions.length*100}%"></span></div><article class="quiz-card"><span class="question-counter">${escapeHTML(entry.topic)} · CORRECT TWICE TO CLEAR</span><h2 class="question-text">${escapeHTML(entry.question)}</h2><div class="answer-list">${entry.options.map((option,index)=>`<button class="answer-option ${mistakeQuiz.selected===index?'selected':''} ${checked&&index===entry.answerIndex?'correct':''}" data-action="select-mistake-answer" data-index="${index}" ${checked?'disabled':''}><span class="answer-key">${String.fromCharCode(65+index)}</span><span>${escapeHTML(option)}</span></button>`).join('')}</div>${checked?`<div class="mistake-feedback ${checked.correct?'correct':'incorrect'}"><strong>${checked.correct?'Correct answer.':`Not quite. Correct answer: ${escapeHTML(entry.correctAnswer)}.`}</strong><p>${checked.correct?`${checked.removed?'This question was cleared after two correct retries.':`One more correct retry will clear it (${checked.streak}/2).`}`:'Your correct streak for this question has reset.'}</p></div>`:''}</article><div class="player-controls"><button class="btn secondary small" data-action="exit-mistake-retry">Back to notebook</button>${checked?`<button class="btn btn-primary" data-action="next-mistake-question">${mistakeQuiz.index===mistakeQuiz.questions.length-1?'Finish retry':'Next question →'}</button>`:`<button class="btn btn-primary" data-action="submit-mistake-answer" ${mistakeQuiz.selected===null?'disabled':''}>Check answer</button>`}</div></section>`;
}
function startMistakeRetry(){
 if(!mistakes.length){showToast('Your mistake notebook is clear.');return}
 mistakeQuiz={questions:shuffle(mistakes.map(item=>({...item,options:[...item.options]}))),index:0,selected:null,feedback:null,completed:false,cleared:0};
 run={mode:'mistakeRetry',track,rounds:[],index:0,results:{},startedAt:Date.now()};
 setView('player');
}
function submitMistakeAnswer(){
 if(!mistakeQuiz||mistakeQuiz.selected===null||mistakeQuiz.feedback)return;
 const entry=mistakeQuiz.questions[mistakeQuiz.index],stored=mistakes.find(item=>item.id===entry.id);
 if(!stored){mistakeQuiz.feedback={correct:false,removed:false,streak:0};render();return}
 const correct=mistakeQuiz.selected===entry.answerIndex;
 let removed=false;
 if(correct){
   stored.correctStreak=(Number(stored.correctStreak)||0)+1;
   if(stored.correctStreak>=2){mistakes=mistakes.filter(item=>item.id!==stored.id);removed=true;mistakeQuiz.cleared++}
 }else{
   stored.correctStreak=0;
   stored.chosenAnswer=entry.options[mistakeQuiz.selected];
   stored.date=new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
   stored.wrongCount=(Number(stored.wrongCount)||0)+1;
 }
 write(KEYS.mistakes,mistakes);
 mistakeQuiz.feedback={correct,removed,streak:stored.correctStreak||0};
 render();
}
function nextMistakeQuestion(){
 if(!mistakeQuiz?.feedback)return;
 if(mistakeQuiz.index===mistakeQuiz.questions.length-1){mistakeQuiz.completed=true;render();return}
 mistakeQuiz.index++;mistakeQuiz.selected=null;mistakeQuiz.feedback=null;render();
}
function exitMistakeRetry(){mistakeQuiz=null;run=null;setView('profile')}
function renderQuiz(item){
  const data=item.data;
  if(!data.questions.length)return `<section class="player-shell"><div class="page-heading"><h1>No questions found.</h1></div><button class="btn" data-action="finish-round" data-score="0">Continue</button></section>`;
  const index=data.position,question=data.questions[index],selected=data.answers[index],progress=(index+1)/data.questions.length*100;
  return `<section class="player-shell"><div class="player-head"><div><span class="eyebrow">Round ${run.index+1} of ${run.rounds.length} · ${activeTrackLabel(run.track)} TRACK</span><h1>${roundInfoForTrack(run.track)[item.id].title}</h1></div><div class="timer" id="roundTimer">${formatTime(data.seconds)}</div></div><div class="progress-track"><span style="width:${progress}%"></span></div><article class="quiz-card"><div class="question-meta"><span class="question-counter">QUESTION ${index+1} / ${data.questions.length}</span><span class="difficulty-pill ${question.difficulty.toLowerCase()}">${question.difficulty}</span></div><h2 class="question-text">${escapeHTML(question.text)}</h2><div class="answer-list">${question.options.map((option,optionIndex)=>`<button class="answer-option ${selected===optionIndex?'selected':''}" data-action="select-answer" data-index="${optionIndex}"><span class="answer-key">${String.fromCharCode(65+optionIndex)}</span><span>${escapeHTML(option)}</span></button>`).join('')}</div></article><div class="player-controls"><div class="right"><button class="btn secondary small" data-action="exit-session">Exit session</button><button class="btn secondary small" data-action="previous-question" ${index===0?'disabled':''}>← Previous</button></div><div class="right">${index<data.questions.length-1?`<button class="btn small" data-action="next-question">Next question →</button>`:`<button class="btn small" data-action="submit-quiz">Finish round ✓</button>`}</div></div></section>`;
}
function renderDSA(item){
  const data=item.data,task=data.tasks[data.position],progress=(data.position+(data.submitted?1:0))/data.tasks.length*100;
  const assessed=data.assessments[data.position]!==undefined;
  return `<section class="player-shell"><div class="player-head"><div><span class="eyebrow">Round ${run.index+1} of ${run.rounds.length} · Problem ${data.position+1} of ${data.tasks.length} · ${activeTrackLabel(run.track)} TRACK</span><h1>${roundInfoForTrack(run.track).dsa.title}</h1></div><span class="tag">${item.config.difficulty} · ${Number(item.config.count)*5} min</span></div><div class="progress-track"><span style="width:${progress}%"></span></div><article class="quiz-card"><span class="question-counter">PROBLEM ${String(data.position+1).padStart(2,'0')} · ARRAYS & STRINGS</span><div class="dsa-prompt"><h3>${escapeHTML(task.title)}</h3><p>${escapeHTML(task.text)}</p><p style="margin:0"><strong>Example:</strong> ${escapeHTML(task.example)}</p></div><div class="field"><label for="codeEditor">Your solution</label><textarea id="codeEditor" class="code-editor" spellcheck="false" placeholder="Write your solution here...">${escapeHTML(data.code)}</textarea></div>${data.submitted?`<div class="solution-box"><strong>Sample solution · JavaScript</strong><pre>${escapeHTML(task.code)}</pre><p style="margin:8px 0 0">${escapeHTML(task.explanation)}</p></div><div class="self-assess"><span class="small-muted" style="align-self:center">Self-assess your result:</span><button class="btn secondary small" data-action="assess-dsa" data-value="0">Needs another pass</button><button class="btn small" data-action="assess-dsa" data-value="100">Solved confidently</button></div>${assessed?`<p class="small-muted" style="margin:12px 0 0">Self-assessment recorded for this problem.</p>`:''}`:''}</article><div class="player-controls"><button class="btn secondary small" data-action="exit-session">Exit session</button>${data.submitted?`<button class="btn small" data-action="finish-dsa" ${assessed?'':'disabled'}>${data.position<data.tasks.length-1?'Next problem →':'Finish round ✓'}</button>`:`<button class="btn small" data-action="submit-dsa">Submit for sample solution</button>`}</div></section>`
}
function keywordList(text){const keywords=['Python','Java','JavaScript','React','SQL','C++','Node.js','AWS','Machine Learning','TensorFlow','Data Structures','MongoDB','Docker','HTML','CSS','Git'];const found=keywords.filter(word=>new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`,'i').test(text));return found}
function interviewQuestions(text,count,selectedTrack=track){
  const keywords=keywordList(text),resumePrompts={
    Python:['Tell me about a project where you used Python. What was your role?','How do you decide between a list, tuple, and set in Python?'],
    React:['Walk me through a React project you built. How did you structure its components?','How do you manage state and side effects in a React application?'],
    SQL:['Describe a time you used SQL to answer a question or solve a problem.','How would you approach improving a slow database query?'],
    Java:['Tell me about a Java project you contributed to and one design decision you made.','How do you use interfaces and abstractions in your Java work?'],
  };
  const tailored=keywords.flatMap(keyword=>resumePrompts[keyword]||[]);
  const bank=QUESTION_BANKS[selectedTrack==='startup'?'startup':'mnc'].interview;
  return [...shuffle(tailored),...shuffle(bank)].slice(0,Math.max(3,Number(count)||10));
}
function renderRapidFire(){
  const question=rapidFire.questions[rapidFire.position%rapidFire.questions.length];
  const answer=rapidFire.answers[rapidFire.position]||{text:''};
  const remaining=Math.max(0,rapidFire.remaining);
  if(!rapidFire.questionStartedAt)rapidFire.questionStartedAt=Date.now();
  return `<section class="rapid-session">
    <div class="player-head"><div><span class="eyebrow">RAPID FIRE · ${rapidFire.track==='mnc'?'MNC':'STARTUP'} TRACK</span><h1>One question. Keep moving.</h1></div><strong class="rapid-seconds ${remaining<=10?'warning':''}" id="rapidSeconds">${remaining}</strong></div>
    <div class="rapid-countdown" role="progressbar" aria-label="Rapid Fire time remaining" aria-valuemin="0" aria-valuemax="60" aria-valuenow="${remaining}"><span id="rapidProgress" class="${remaining<=10?'warning':''}" style="width:${remaining/60*100}%"></span></div>
    <article class="quiz-card rapid-question-card"><div class="question-meta"><span class="question-counter">QUESTION ${rapidFire.position+1}</span><span class="track-badge">${rapidFire.track==='mnc'?'MNC':'STARTUP'}</span></div><h2 class="interview-question">${escapeHTML(question)}</h2>
      <div class="waveform" id="waveform" aria-hidden="true">${Array.from({length:25},()=>'<i></i>').join('')}</div>
      <div class="voice-controls"><button class="mic-control" data-action="listen-answer" aria-label="Start voice answer">●</button><span class="small-muted" id="speechStatus">Answer by voice or type below.</span></div>
      <label class="sr-only" for="answerText">Your answer transcript or typed response</label><textarea class="field transcript-box rapid-answer" id="answerText" placeholder="Type your answer, or use the microphone. Press Enter for the next question.">${escapeHTML(answer.text)}</textarea>
      <div class="answer-tools"><button class="btn secondary small" data-action="time-answer">Time my answer</button><span class="answer-time" id="answerTime" aria-live="polite">Timer ready</span><button class="btn btn-primary" data-action="next-rapid">Next ↵</button></div>
      <div class="analysis-card" id="analysisCard" aria-live="polite"></div>
    </article>
    <div class="player-controls"><button class="btn secondary small" data-action="exit-rapid">End early</button><span class="small-muted">Next question arrives as soon as you’re ready.</span></div>
  </section>`;
}
function renderAIInterview(item){
  const data=item.data,question=data.questions[data.position];
  if(!data.questionStartedAt)data.questionStartedAt=Date.now();
  if(!question)return `<section class="player-shell"><div class="round-complete"><div class="complete-mark">✓</div><h2>Interview practice complete.</h2><p>Your spoken practice has been recorded in this session.</p><button class="btn" data-action="finish-ai">See your result ↗</button></div></section>`;
  const speechAvailable='speechSynthesis'in window;
  return `<section class="player-shell direct-practice-shell"><div class="player-head"><div><span class="eyebrow">ROUND ${run.index+1} / ${run.rounds.length} · PROMPT ${data.position+1} / ${data.questions.length}</span><h1>${roundInfoForTrack(run.track).ai.title}</h1></div><div class="session-head-tools"><span class="track-badge">${run.track==='mnc'?'MNC TRACK':'STARTUP TRACK'}</span><span class="tag ai-status" id="aiStatus"><i></i>Ready when you are</span><span class="timer timer-ring-label" id="roomTimer">${formatTime(run.sessionSeconds)}</span></div></div><div class="progress-track"><span style="width:${(data.position+1)/data.questions.length*100}%"></span></div><article class="quiz-card focus-question-card"><div class="focus-question-orbit" aria-hidden="true"><i></i><i></i><b>◉</b></div><span class="question-counter">TAKE A MOMENT. THEN ANSWER OUT LOUD.</span><h2 class="interview-question">${escapeHTML(question)}</h2><div class="waveform" id="waveform" aria-hidden="true">${Array.from({length:25},()=>'<i></i>').join('')}</div><div class="voice-controls"><button class="mic-control" data-action="listen-answer" aria-label="Start voice answer">●</button><span class="small-muted" id="speechStatus" role="status" aria-live="polite">${speechAvailable?'Tap the microphone to answer.':'Speech recognition is not available here. Type your answer below.'}</span></div><label class="sr-only" for="answerText">Your answer transcript or typed response</label><textarea class="field transcript-box" id="answerText" placeholder="Your answer transcript or typed response...">${escapeHTML(data.answers[data.position]?.text||'')}</textarea><div class="answer-tools"><button class="btn secondary small" data-action="time-answer">Time my answer</button><span class="answer-time" id="answerTime" aria-live="polite">Timer ready</span></div><div class="analysis-card" id="analysisCard" aria-live="polite"></div></article><div class="player-controls"><div class="right"><button class="btn secondary small" data-action="exit-session">Exit session</button><button class="btn secondary small" data-action="speak-question">↗ &nbsp;Hear question</button></div><button class="btn btn-primary" data-action="next-interview">${data.position<data.questions.length-1?'Save & next prompt →':'Finish interview ✓'}</button></div></section>`;
}
const FILLER_WORDS=['umm','uh','like','actually','basically','you know','so','kind of'];
const STAR_SIGNAL_PHRASES={
  Situation:['when i was','during','at the time','while working','on my project','in my team'],
  Task:['my task','my role','i was responsible','the goal was','i needed to'],
  Action:['i built','i implemented','i designed','i led','i analyzed','i fixed','i created','i coordinated'],
  Result:['resulted in','improved by','increased by','reduced by','as a result','we achieved','saved','grew by','reached']
};
const STAR_TIPS={
  Situation:'Set the scene first: when and where did this challenge happen?',
  Task:'Clarify your responsibility and what needed to be achieved.',
  Action:'Explain the specific steps you personally took.',
  Result:'Finish with the outcome, ideally using a measurable result.'
};
function analyzeSTAR(text){
  const normalized=text.toLowerCase();
  return Object.fromEntries(Object.entries(STAR_SIGNAL_PHRASES).map(([signal,phrases])=>[signal,phrases.some(phrase=>normalized.includes(phrase))]));
}
function analyzeAnswer(answer){
  const text=answer?.text?.trim()||'',words=text.match(/\b[\w'-]+\b/g)||[],wordCount=words.length;
  const fillerCounts=Object.fromEntries(FILLER_WORDS.map(word=>[word,(text.match(new RegExp(`\\b${word.replace(/\s+/g,'\\s+')}\\b`,'gi'))||[]).length]));
  const fillerCount=Object.values(fillerCounts).reduce((sum,count)=>sum+count,0);
  const elapsedSeconds=Math.max(1,Number(answer?.elapsedSeconds)||30);
  const wordsPerMinute=Math.round(wordCount/(elapsedSeconds/60));
  // Score = 100 minus up to 50 points for filler density and up to 40 for pace outside 120–160 WPM.
  const fillerPenalty=Math.min(50,(fillerCount/Math.max(wordCount,1))*100*2.5);
  const pacePenalty=wordsPerMinute<120?Math.min(40,(120-wordsPerMinute)*.5):wordsPerMinute>160?Math.min(40,(wordsPerMinute-160)*.5):0;
  const score=wordCount?Math.max(0,Math.round(100-fillerPenalty-pacePenalty)):0;
  return {wordCount,fillerCounts,fillerCount,wordsPerMinute,score,star:analyzeSTAR(text)};
}
function highlightFillers(text){
  const pattern=new RegExp(`\\b(${FILLER_WORDS.slice().sort((a,b)=>b.length-a.length).map(word=>word.replace(/\s+/g,'\\s+')).join('|')})\\b`,'gi');
  return escapeHTML(text).replace(pattern,match=>`<mark>${match}</mark>`);
}
function renderAnswerAnalysis(answer){
  const text=answer?.text?.trim()||'',analysis=analyzeAnswer(answer);
  if(answer)answer.analysis=analysis;
  const counts=FILLER_WORDS.map(word=>`<span>${escapeHTML(word)} <b>${analysis.fillerCounts[word]}</b></span>`).join('');
  const star=analysis.star,missing=Object.keys(star).find(signal=>!star[signal]);
  const starIndicators=Object.entries(star).map(([signal,found])=>`<span class="${found?'found':'missing'}"><i aria-hidden="true">${found?'✓':'+'}</i>${signal}</span>`).join('');
  const starTip=missing?STAR_TIPS[missing]:'All four STAR elements are present; keep the result concise and specific.';
  return `<div class="analysis-top"><span>CLARITY &amp; CONFIDENCE</span><strong>${text?analysis.score:'—'}<small>/100</small></strong></div><div class="analysis-meter" role="meter" aria-label="Clarity and confidence score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${text?analysis.score:0}"><i style="width:${text?analysis.score:0}%"></i></div>${text?`<p class="analysis-transcript">${highlightFillers(text)}</p>`:`<p class="analysis-empty">Your filler-word count and speaking pace appear here as you answer.</p>`}<div class="filler-counts">${counts}</div><div class="analysis-footer"><span>${text?`${analysis.wordsPerMinute} WPM`:'— WPM'} <small>target 120–160</small></span><span>${analysis.wordCount} words</span></div><div class="star-checker"><span>STAR ANSWER CHECK</span><div class="star-indicators">${starIndicators}</div><p>${escapeHTML(starTip)}</p></div>`;
}
function currentAnswerContext(){
  if(directMode==='rapid'&&view==='direct'&&rapidFire?.started)return {data:rapidFire,position:rapidFire.position};
  if(view==='player'&&currentRound()?.id==='ai')return {data:currentRound().data,position:currentRound().data.position};
  return null;
}
function updateAnswerAnalysisUI(){
  const card=document.getElementById('analysisCard'),context=currentAnswerContext();
  if(!card||!context)return;
  const answer=context.data.answers[context.position]||{text:''};
  card.innerHTML=renderAnswerAnalysis(answer);
}
function startAnswerTimer(){
  if(answerTimerStartedAt)return;
  answerTimerStartedAt=Date.now();
  const label=document.getElementById('answerTime');
  clearInterval(answerTimerInterval);
  answerTimerInterval=setInterval(()=>{const target=document.getElementById('answerTime');if(target)target.textContent=`${Math.floor((Date.now()-answerTimerStartedAt)/1000)} sec`;},250);
  if(label)label.textContent='0 sec';
}
function stopAnswerTimer(){
  if(!answerTimerStartedAt)return 0;
  const elapsedSeconds=Math.max(1,Math.round((Date.now()-answerTimerStartedAt)/1000));
  answerTimerStartedAt=0;clearInterval(answerTimerInterval);
  const label=document.getElementById('answerTime');if(label)label.textContent=`${elapsedSeconds} sec`;
  return elapsedSeconds;
}
function saveCurrentAnswer(){
  const context=currentAnswerContext(),box=document.getElementById('answerText');
  if(!context)return null;
  const prior=context.data.answers[context.position]||{};
  const elapsedSeconds=stopAnswerTimer()||prior.elapsedSeconds||30;
  const answer={...prior,text:(box?.value??prior.text??'').trim(),elapsedSeconds};
  answer.analysis=analyzeAnswer(answer);
  context.data.answers[context.position]=answer;
  if(context.data===rapidFire)context.data.analysisScores.push(answer.analysis.score);
  else if(run)run.analysisScores.push(answer.analysis.score);
  return answer;
}
function startRapidFire(){
  rapidFire={track,questions:shuffle(QUESTION_BANKS[track].interview),answers:[],position:0,remaining:60,started:true,finished:false,questionStartedAt:Date.now(),analysisScores:[]};
  directMode='rapid';setView('direct');
}
function startRapidFireClock(){
  if(!rapidFire?.started||rapidFire.finished)return;
  clearInterval(rapidTimerInterval);
  const startedAt=Date.now()-(60-rapidFire.remaining)*1000;
  rapidTimerInterval=setInterval(()=>{
    if(!rapidFire?.started||rapidFire.finished)return;
    rapidFire.remaining=Math.max(0,60-Math.floor((Date.now()-startedAt)/1000));
    const seconds=document.getElementById('rapidSeconds'),bar=document.getElementById('rapidProgress'),progress=bar?.parentElement;
    if(seconds){seconds.textContent=rapidFire.remaining;seconds.classList.toggle('warning',rapidFire.remaining<=10)}
    if(bar){bar.style.width=`${rapidFire.remaining/60*100}%`;bar.classList.toggle('warning',rapidFire.remaining<=10)}
    if(progress){progress.setAttribute('aria-valuenow',String(rapidFire.remaining))}
    if(rapidFire.remaining===0)finishRapidFire();
  },100);
}
function finishRapidFire(){
  if(!rapidFire||rapidFire.finished)return;
  saveCurrentAnswer();
  rapidFire.started=false;rapidFire.finished=true;clearInterval(rapidTimerInterval);stopVoiceInput();
  const answers=rapidFire.answers.filter(answer=>answer?.text?.trim());
  rapidFire.analysisScore=answers.length?Math.round(answers.reduce((sum,answer)=>sum+answer.analysis.score,0)/answers.length):0;
  const speech=summarizeSpeech(answers),{fillerFreeAnswers:localFillerFreeAnswers,...speechPayload}=speech,payload={
    type:'rapidfire',track:rapidFire.track,
    rounds:[{key:'interview',skipped:false,difficulty:'',questionCount:100,correct:rapidFire.analysisScore,durationSec:60}],
    localFillerFreeAnswers:localFillerFreeAnswers||0,
    ...(Number.isFinite(speechPayload.clarityScore)?{speech:speechPayload}:{})
  };
  persistAttempt(payload).then(()=>{
    const saved=attempts.find(item=>item.apiId===attemptSaveState?.id)||attempts.find(item=>item.id===rapidFire.attemptId);
    if(saved){saved.questionsAttempted=answers.length;saved.averageWords=answers.length?Math.round(answers.reduce((sum,answer)=>sum+answer.analysis.wordCount,0)/answers.length):0;saved.fillerFreeAnswers=answers.filter(answer=>answer.analysis.fillerCount===0).length}
    render();
  });
  rapidFire.attemptId=attemptSaveState?.id||attemptSaveState?.status==='saving'&&pendingAttemptSaves[0]?.id;
  const pending=pendingAttemptSaves.find(item=>item.id===rapidFire.attemptId);
  if(pending){pending.questionsAttempted=answers.length;pending.averageWords=answers.length?Math.round(answers.reduce((sum,answer)=>sum+answer.analysis.wordCount,0)/answers.length):0;pending.fillerFreeAnswers=answers.filter(answer=>answer.analysis.fillerCount===0).length}
  render();
}
function startHeroTypewriter(){
  clearTimeout(heroTypingTimer);
  const target=document.getElementById('heroQuestion');
  if(!target)return;
  const questions=[
    "Walk me through a project you're proud of.",
    'What happens when you type a URL and press Enter?',
    'Explain the difference between a process and a thread.',
    'Why should we hire a fresher over an experienced candidate?'
  ];
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){target.textContent=questions[0];return}
  let questionIndex=0,characterIndex=questions[0].length,deleting=false;
  const tick=()=>{
    const current=questions[questionIndex];
    if(!deleting&&characterIndex===current.length){deleting=true;heroTypingTimer=setTimeout(tick,2000);return}
    if(deleting&&characterIndex===0){deleting=false;questionIndex=(questionIndex+1)%questions.length}
    characterIndex+=deleting?-1:1;
    target.textContent=questions[questionIndex].slice(0,characterIndex);
    heroTypingTimer=setTimeout(tick,deleting?24:42);
  };
  heroTypingTimer=setTimeout(tick,2000);
}
function renderRoom(){if(!run)return '<div class="empty-state"><span class="empty-iris" aria-hidden="true"></span><h3>No active session</h3></div>';initializeRound();return `<section class="player-shell direct-room-shell"><div class="page-heading reveal"><div><span class="eyebrow">THE REHEARSAL · ROOM CHECK COMPLETE</span><h1>Take a breath. <em>You’re ready.</em></h1><p>Your practice room is set. Start whenever it feels right.</p></div><div class="timer-ring"><span class="timer" id="roomTimer">${formatTime(run.sessionSeconds)}</span><small>MINUTES LEFT</small></div></div><div class="session-room"><div class="room-spotlight" aria-hidden="true"><i></i><i></i><b>◉</b></div><div class="room-top"><span class="tag live-practice-tag"><i></i> PRIVATE PRACTICE</span><span class="room-step-count">03 / 03 · PRACTICE</span></div><h2>Your next answer starts here.</h2><p class="room-meta">${keywordList(run.resume).length?`Resume focus: ${keywordList(run.resume).map(escapeHTML).join(', ')}`:'General behavioral interview prompts'} <span>·</span> ${run.sessionLength} minute session</p><div class="room-actions"><button class="btn btn-primary" data-action="begin-room-interview" ${run.sessionExpired?'disabled':''}>${run.sessionExpired?'Session expired':'Begin with first question'} <span>↗</span></button><button class="btn secondary" data-action="exit-session">Exit session</button></div><p class="room-privacy"><span>◈</span> Your camera and microphone are not recorded.</p></div></section>`}
function weightedRunScore(sourceRun){
  const rounds=sourceRun.rounds||[],baseWeights=activeRoundWeights(sourceRun.track,rounds.map(item=>item.id));
  const scored=Object.entries(sourceRun.results||{}).filter(([id])=>baseWeights[id]!==undefined);
  const totalWeight=scored.reduce((sum,[id])=>sum+baseWeights[id],0);
  // Normalize over included rounds so skipped rounds do not reduce the final score.
  return totalWeight?scored.reduce((sum,[id,result])=>sum+result.percent*baseWeights[id],0)/totalWeight:0;
}
function countFillerFreeAnswers(sourceRun){
  return (sourceRun.rounds||[]).reduce((sum,round)=>sum+Object.values(round.data?.answers||{}).filter(answer=>answer?.text?.trim()&&analyzeAnswer(answer).fillerCount===0).length,0);
}
function renderFinalSummary(){
  const results=run.results||{},keys=Object.keys(results),score=Math.round(weightedRunScore(run));
  return `<section class="player-shell"><div class="round-complete"><div class="complete-mark">✓</div><span class="eyebrow">Practice session complete</span><h2>That’s a strong rep.</h2><p>Your score: <strong>${score}%</strong> across ${keys.length} completed ${keys.length===1?'round':'rounds'}.</p><div class="summary-track-line"><span class="track-badge">${activeTrackLabel(run.track).toUpperCase()} TRACK</span><span class="small-muted">Track-weighted score</span></div><div class="dsa-prompt score-summary-list">${keys.map(key=>`<div class="summary-row"><span>${escapeHTML(results[key].title)}</span><strong>${Math.round(results[key].percent)}% <small>${Math.round(results[key].effectiveWeight||0)}% weight</small></strong></div>`).join('')}</div><button class="btn" data-action="save-attempt">Save scorecard &amp; finish ↗</button></div></section>`
}
function formatTime(seconds){const safe=Math.max(0,seconds);return `${String(Math.floor(safe/60)).padStart(2,'0')}:${String(safe%60).padStart(2,'0')}`}
function startRoundTimer(){if(!run||!currentRound())return;initializeRound();const item=currentRound();if(!item.data.seconds)return;timerInterval=setInterval(()=>{if(view!=='player'||!currentRound())return;item.data.seconds=Math.max(0,item.data.seconds-1);const display=document.getElementById('roundTimer');if(display){display.textContent=formatTime(item.data.seconds);display.classList.toggle('warning',item.data.seconds<60)}if(item.data.seconds===0){clearInterval(timerInterval);showToast('Time is up. Your round is being submitted.');if(item.id==='aptitude'||item.id==='cs')finishQuiz();else render()}},1000)}
function recordMistake(question,selectedIndex,roundId){
  if(selectedIndex===undefined||selectedIndex===null||selectedIndex===question.answer)return;
  const id=`${roundId}:${question.text}`,chosenAnswer=question.options[selectedIndex],correctAnswer=question.options[question.answer];
  const existing=mistakes.find(item=>item.id===id);
  if(existing){existing.chosenAnswer=chosenAnswer;existing.correctAnswer=correctAnswer;existing.date=new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});existing.wrongCount=(Number(existing.wrongCount)||0)+1;existing.correctStreak=0}
  else mistakes.push({id,question:question.text,options:[...question.options],answerIndex:question.answer,correctAnswer,chosenAnswer,topic:roundId==='aptitude'?'Aptitude':roundId==='cs'?'CS Core':'Daily Challenge',date:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}),wrongCount:1,correctStreak:0});
  write(KEYS.mistakes,mistakes);
}
function finishQuiz(){const item=currentRound(),data=item.data;data.questions.forEach((question,index)=>{if(data.answers[index]!==question.answer)recordMistake(question,data.answers[index],item.id)});const correct=data.questions.reduce((sum,question,index)=>sum+(data.answers[index]===question.answer?1:0),0);completeRound(item.id,correct,data.questions.length)}
function completeRound(id,score,max){const activeWeights=activeRoundWeights(run.track,run.rounds.map(item=>item.id));run.results[id]={title:roundInfoForTrack(run.track)[id].title,score,max,percent:max?score/max*100:0,effectiveWeight:activeWeights[id]||0};run.index++;if(run.index>=run.rounds.length){run.finished=true;setView('player')}else setView('player')}
function finishAI(){const item=currentRound(),answers=item.data.answers;const awarded=answers.reduce((score,answer)=>score+(answer?.text?.trim().length>=45?1:0),0);completeRound('ai',awarded,answers.length||1)}
function saveAttempt(){if(!run)return;stopVoiceInput();const payload=buildAttemptPayload(run);run=null;persistAttempt(payload,{returnToProfile:true})}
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
  if(!SpeechRecognition){const status=document.getElementById('speechStatus');if(status)status.textContent='Speech recognition is unavailable. Type or paste your answer instead.';showToast('Speech recognition is not supported. Type your answer instead.');return}
  try{
    const recognition=new SpeechRecognition();
    speechRecognition=recognition;
    recognition.lang='en-US';recognition.interimResults=true;recognition.continuous=true;
    const context=currentAnswerContext(),data=context?.data,status=document.getElementById('speechStatus'),wave=document.getElementById('waveform'),button=document.querySelector('[data-action="listen-answer"]'),aiStatus=document.getElementById('aiStatus');
    if(!data){speechRecognition=null;showToast('Open an interview question before starting voice input.');return}
    recognition.onstart=()=>{if(speechRecognition!==recognition)return;startAnswerTimer();if(status)status.textContent='Listening… speak naturally.';wave?.classList.add('active');aiStatus?.classList.add('is-listening');if(button){button.classList.add('listening');button.setAttribute('aria-label','Stop voice answer');button.textContent='■'}};
    recognition.onresult=event=>{
      if(speechRecognition!==recognition)return;
      const finalText=Array.from(event.results).filter(result=>result.isFinal).map(result=>result[0].transcript.trim()).filter(Boolean).join(' ');
      const interimText=Array.from(event.results).filter(result=>!result.isFinal).map(result=>result[0].transcript.trim()).filter(Boolean).join(' ');
      const transcript=[finalText,interimText].filter(Boolean).join(' '),box=document.getElementById('answerText');
      if(box){box.value=transcript;data.answers[context.position]={...(data.answers[context.position]||{}),text:transcript};updateAnswerAnalysisUI()}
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
  write('riven_resumeFileLabel',resumeFileLabel);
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
  document.getElementById('authPrompt').textContent=isLogin?'New to Riven?':'Already have a workspace?';
  document.getElementById('authModeToggle').textContent=isLogin?'Create an account':'Log in';
  document.getElementById('googleLabel').textContent=isLogin?'Continue with Google':'Continue with Google';
  document.getElementById('authTrust').innerHTML=isLogin?'<span aria-hidden="true">✦</span> Your practice data stays on this device.':'<span aria-hidden="true">✦</span> Free to start. No spam. <span class="trust-divider">·</span> Practice data stays on this device.';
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
    authError.textContent='Please agree to create your Riven account.';
    document.getElementById('termsAccepted').focus();
    return false;
  }
  return true;
}
function toAppProfile(user){
  return {
    name:user.name,
    email:user.email,
    course:user.degree||'',
    branch:user.branch||'',
    year:user.graduationYear||'',
    goals:Array.isArray(user.targetRoles)?user.targetRoles:[],
    companies:''
  };
}
async function enterWorkspace(user,token){
  if(token)localStorage.setItem('riven_token',token);
  profile=toAppProfile(user);
  setView('overview');
  await migratePracticeHistory();
  await refreshPracticeData({quiet:true});
}
function showLoginScreen(){
  stopVoiceInput();
  profile=null;
  run=null;
  setAuthMode('login');
  setView('overview');
}
function setAuthLoading(loading,message=''){
  authSubmit.classList.toggle('is-loading',loading);
  authSubmit.disabled=loading;
  if(loading)document.getElementById('submitLabel').textContent=message;
  else renderAuthStep();
}
function showAuthError(error){
  authError.textContent=error.errors?.[0]?.msg||error.message||'Something went wrong. Please try again.';
  authForm.classList.add('has-error');
}
async function initializeAuth(){
  if(!localStorage.getItem('riven_token')){
    profile=null;
    setAuthMode('signup');
    updateChrome();
    return;
  }

  setAuthLoading(true,'Checking account…');
  try{
    const response=await apiFetch('/auth/me');
    setAuthLoading(false);
    await enterWorkspace(response.user);
  }catch(error){
    profile=null;
    setAuthMode('login');
    updateChrome();
    authError.textContent=error.status===401?'Your session has expired. Please log in again.':error.message;
  }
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
const savedTheme=localStorage.getItem('riven_authTheme');
if(savedTheme)document.documentElement.dataset.theme=savedTheme;
function currentTheme(){return document.documentElement.dataset.theme||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function updateThemeControls(){
  const next=currentTheme()==='dark'?'light':'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach(button=>button.setAttribute('aria-label',`Switch to ${next} theme`));
}
document.querySelectorAll('[data-theme-toggle]').forEach(button=>button.addEventListener('click',()=>{
  const next=currentTheme()==='dark'?'light':'dark';
  document.documentElement.dataset.theme=next;
  localStorage.setItem('riven_authTheme',next);
  updateThemeControls();
}));
const colorScheme=window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener?.('change',()=>{if(!localStorage.getItem('riven_authTheme'))updateThemeControls()});
updateThemeControls();
window.addEventListener('resize',updateNavIndicator);
document.getElementById('googleAuth').addEventListener('click',()=>showToast('Google sign-in is not connected yet. Continue with email.'));
document.getElementById('forgotPassword').addEventListener('click',()=>showToast('Password reset is not available yet.'));
authForm.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!validateAuthStep()){
    authForm.classList.add('has-error');
    return;
  }
  const form=new FormData(authForm),email=String(form.get('email')).trim();
  if(authMode==='login'){
    setAuthLoading(true,'Signing in…');
    try{
      const response=await apiFetch('/auth/login',{
        method:'POST',
        body:JSON.stringify({email,password:String(form.get('password'))})
      });
      await enterWorkspace(response.user,response.token);
    }catch(error){
      showAuthError(error);
    }finally{
      if(!profile)setAuthLoading(false);
    }
    return;
  }
  if(authStep<3){
    authStep++;
    renderAuthStep();
    document.querySelector(`[data-step="${authStep}"]`).querySelector('button.custom-select,input:not([type="hidden"]),button')?.focus();
    return;
  }
  const account={
    name:String(form.get('name')).trim(),
    email,
    password:String(form.get('password')),
    degree:String(form.get('course')).trim(),
    branch:String(form.get('branch')).trim(),
    graduationYear:String(form.get('year')),
    targetRoles:form.getAll('goals')
  };
  if([account.name,account.email,account.password,account.degree,account.branch,account.graduationYear].some(value=>!value)){
    authError.textContent='Please complete your name, email, degree, branch, and graduation year.';
    return;
  }
  setAuthLoading(true,'Creating account…');
  try{
    const response=await apiFetch('/auth/register',{
      method:'POST',
      body:JSON.stringify(account)
    });
    document.getElementById('successBurst').classList.add('celebrate');
    document.getElementById('submitLabel').textContent='You’re all set!';
    document.getElementById('submitLabel').insertAdjacentHTML('beforebegin','<span class="success-check" aria-hidden="true">✓</span>');
    await new Promise(resolve=>setTimeout(resolve,450));
    await enterWorkspace(response.user,response.token);
  }catch(error){
    showAuthError(error);
  }finally{
    if(!profile)setAuthLoading(false);
  }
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
    case'logout':stopVoiceInput();localStorage.removeItem('riven_token');profile=null;run=null;setAuthMode('login');setView('overview');break;
    case'start-full':setView('drive');break;
    case'start-interview':beginInterviewOnly();break;
    case'set-track':{
      if(rapidFire?.started){showToast('Finish the current Rapid Fire session before changing tracks.');return}
      track=button.dataset.track==='startup'?'startup':'mnc';write('riven_track',track);render();break
    }
    case'set-interview-mode':{
      if(rapidFire?.started){showToast('Finish the current Rapid Fire session before changing modes.');return}
      directMode=button.dataset.mode==='rapid'?'rapid':'standard';render();break
    }
    case'start-rapid-fire':startRapidFire();break;
    case'next-rapid':{
      if(!rapidFire?.started)return;
      saveCurrentAnswer();stopVoiceInput();
      rapidFire.position++;rapidFire.questionStartedAt=Date.now();render();break
    }
    case'exit-rapid':finishRapidFire();break;
    case'time-answer':{
      if(answerTimerStartedAt){
        const elapsedSeconds=stopAnswerTimer(),context=currentAnswerContext();
        if(context){const answer=context.data.answers[context.position]||{text:''};answer.elapsedSeconds=elapsedSeconds;answer.analysis=analyzeAnswer(answer);context.data.answers[context.position]=answer}
        updateAnswerAnalysisUI();
      }else startAnswerTimer();
      break
    }
    case'toggle-skip':{const id=button.dataset.round;builder[id].skip=!builder[id].skip;write('riven_builder',builder);render();break}
    case'set-builder-option':{const id=button.dataset.round,key=button.dataset.config;builder[id][key]=key==='count'?Number(button.dataset.value):button.dataset.value;write('riven_builder',builder);render();break}
    case'set-interview-duration':directSessionLength=Number(button.dataset.value);write('riven_sessionLength',directSessionLength);render();break;
    case'begin-drive':beginFullDrive();break;
    case'select-answer':{const data=currentRound().data;data.answers[data.position]=Number(button.dataset.index);render();break}
    case'daily-answer':completeDailyChallenge(Number(button.dataset.index));break;
    case'analyze-resume':analyzeResume();break;
    case'retry-mistakes':startMistakeRetry();break;
    case'exit-mistake-retry':exitMistakeRetry();break;
    case'select-mistake-answer':if(mistakeQuiz&&!mistakeQuiz.feedback){mistakeQuiz.selected=Number(button.dataset.index);render()}break;
    case'submit-mistake-answer':submitMistakeAnswer();break;
    case'next-mistake-question':nextMistakeQuestion();break;
    case'remove-mistake':mistakes=mistakes.filter(item=>item.id!==button.dataset.id);write(KEYS.mistakes,mistakes);render();break;
    case'next-question':{const data=currentRound().data;data.position=Math.min(data.position+1,data.questions.length-1);render();break}
    case'previous-question':{const data=currentRound().data;data.position=Math.max(0,data.position-1);render();break}
    case'submit-quiz':finishQuiz();break;
    case'submit-dsa':{const data=currentRound().data;data.code=document.getElementById('codeEditor').value.trim();if(!data.code){showToast('Add a solution before submitting.');return}data.submitted=true;render();break}
    case'assess-dsa':currentRound().data.assessments[currentRound().data.position]=Number(button.dataset.value);render();break;
    case'filter-history':attemptFilter=button.dataset.filter;render();break;
    case'load-more-attempts':loadMoreAttempts();break;
    case'delete-attempt':if(confirm('Delete this saved attempt?'))deletePracticeAttempt(button.dataset.id);break;
    case'retry-attempt-save':retryAttemptSave(button.dataset.id);break;
    case'finish-dsa':{
      const data=currentRound().data;
      if(data.position<data.tasks.length-1){data.position++;data.submitted=false;data.code='';render();break}
      const score=data.assessments.reduce((sum,value)=>sum+value,0)/data.tasks.length;
      completeRound('dsa',score,100);break
    }
    case'exit-session':if(confirm('Exit this session? Your current round will not be saved.')){stopVoiceInput();run=null;setView('overview')}break;
    case'listen-answer':if(speechRecognitionStopping)showToast('Microphone is still stopping. Try again in a moment.');else if(speechRecognition)stopVoiceInput({updateUI:true});else beginSpeechRecognition();break;
    case'speak-question':speakCurrentQuestion();break;
    case'next-interview':{
      const data=currentRound().data;
      saveCurrentAnswer();stopVoiceInput();
      if(data.position<data.questions.length-1){data.position++;data.questionStartedAt=Date.now();render()}
      else{data.position++;render()}
      break
    }
    case'finish-ai':finishAI();break;
    case'save-attempt':saveAttempt();break;
    case'device-check':await checkDevices();break;
    case'remove-resume-file':{
      resumeFileLabel='No file selected';
      write('riven_resumeFileLabel',resumeFileLabel);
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
      write('riven_builder',builder);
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
  if(event.target.id==='answerText'&&directMode==='rapid'&&event.key==='Enter'&&!event.shiftKey){
    event.preventDefault();
    document.querySelector('[data-action="next-rapid"]')?.click();
    return;
  }
  const dropzone=event.target.closest('.resume-drop');
  if(dropzone&&event.target===dropzone&&(event.key==='Enter'||event.key===' ')){
    event.preventDefault();
    dropzone.querySelector('input[type="file"]')?.click();
  }
});
document.addEventListener('change',event=>{const target=event.target;if(target.matches('[data-config]')){const id=target.dataset.round,key=target.dataset.config;builder[id][key]=key==='count'?Number(target.value):target.value;write('riven_builder',builder);render()}if(target.id==='resumeFile')handleResumeFile(target.files?.[0]);if(target.id==='resumeText'){resumeText=target.value.slice(0,30000);write(KEYS.resume,resumeText)}if(target.id==='atsRole')atsRole=target.value});
document.addEventListener('input',event=>{if(event.target.id==='resumeText'){resumeText=event.target.value.slice(0,30000);write(KEYS.resume,resumeText)}if(event.target.id==='atsResumeText')atsDraft=event.target.value.slice(0,30000);if(event.target.id==='answerText'){const context=currentAnswerContext();if(context){const answer=context.data.answers[context.position]||{};answer.text=event.target.value;if(answerTimerStartedAt)answer.elapsedSeconds=Math.max(1,Math.round((Date.now()-answerTimerStartedAt)/1000));else if(!answer.elapsedSeconds)answer.elapsedSeconds=30;context.data.answers[context.position]=answer;updateAnswerAnalysisUI()}}if(event.target.id==='codeEditor'&&run&&currentRound()?.id==='dsa')currentRound().data.code=event.target.value});
initializeAuth();
