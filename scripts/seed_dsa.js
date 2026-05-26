const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

// Load environment variables from .env.local
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      // Remove surrounding quotes if present
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  });
}

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined;

if (!projectId || !clientEmail || !privateKey) {
  console.error("Error: Missing Firebase credentials in .env.local");
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.cert({
    projectId,
    clientEmail,
    privateKey,
  }),
});

const db = admin.firestore();

// 50 classic problems definitions
const problems = [
  // ARRAYS (10)
  {
    title: "Two Sum",
    slug: "two-sum",
    difficulty: "easy",
    topic: "arrays",
    pattern: "Hash Map / Two Pointers",
    description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.",
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]." },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]", explanation: "Because nums[1] + nums[2] == 6, we return [1, 2]." }
    ],
    hints: [
      "A brute force approach would compare every pair, taking O(N^2) time. Can we do better?",
      "For each number x, we need to find if target - x exists in the array.",
      "Use a hash map to store elements we've seen so far along with their indices to look up the complement in O(1) time."
    ],
    editorial: {
      java: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[0];
    }
}`,
      javascript: `function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`,
      explanation: "We utilize a hash map to achieve O(N) time complexity by storing visited elements and looking up their target complements in constant time."
    }
  },
  {
    title: "Best Time to Buy and Sell Stock",
    slug: "best-time-to-buy-and-sell-stock",
    difficulty: "easy",
    topic: "arrays",
    pattern: "Sliding Window",
    description: "You are given an array `prices` where `prices[i]` is the price of a given stock on the `i-th` day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return `0`.",
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explanation: "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5." },
      { input: "prices = [7,6,4,3,1]", output: "0", explanation: "In this case, no transactions are done and max profit = 0." }
    ],
    hints: [
      "We want to find the largest difference between two numbers where the larger number comes after the smaller number.",
      "Track the minimum price seen so far as you iterate through the prices.",
      "At each step, calculate the potential profit by subtracting the minimum price from the current price, and update the max profit."
    ],
    editorial: {
      java: `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int price : prices) {
            if (price < minPrice) {
                minPrice = price;
            } else if (price - minPrice > maxProfit) {
                maxProfit = price - minPrice;
            }
        }
        return maxProfit;
    }
}`,
      javascript: `function maxProfit(prices) {
    let minPrice = Infinity;
    let maxProfit = 0;
    for (const price of prices) {
        if (price < minPrice) {
            minPrice = price;
        } else {
            maxProfit = Math.max(maxProfit, price - minPrice);
        }
    }
    return maxProfit;
}`,
      explanation: "We traverse the array once while keeping track of the absolute minimum price observed. At each step, we compute the profit if sold today and update the running max profit."
    }
  },
  {
    title: "Contains Duplicate",
    slug: "contains-duplicate",
    difficulty: "easy",
    topic: "arrays",
    pattern: "Hash Set",
    description: "Given an integer array `nums`, return `true` if any value appears at least twice in the array, and return `false` if every element is distinct.",
    examples: [
      { input: "nums = [1,2,3,1]", output: "true" },
      { input: "nums = [1,2,3,4]", output: "false" }
    ],
    hints: [
      "Can we use sorting to make duplicate values adjacent?",
      "Can we use a set data structure to keep track of elements we have already visited?",
      "Inserting elements into a set takes O(1) on average. If an element is already in the set, a duplicate exists."
    ],
    editorial: {
      java: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int num : nums) {
            if (!set.add(num)) return true;
        }
        return false;
    }
}`,
      javascript: `function containsDuplicate(nums) {
    const set = new Set();
    for (const num of nums) {
        if (set.has(num)) return true;
        set.add(num);
    }
    return false;
}`,
      explanation: "Using a hash set allows us to query and insert numbers in O(1) time. The algorithm terminates early and returns true the moment a number already exists in our set."
    }
  },
  {
    title: "Product of Array Except Self",
    slug: "product-of-array-except-self",
    difficulty: "medium",
    topic: "arrays",
    pattern: "Prefix Sum / Accumulator",
    description: "Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`.\n\nThe product of any prefix or suffix of `nums` is guaranteed to fit in a 32-bit integer.\n\nYou must write an algorithm that runs in `O(N)` time and without using the division operation.",
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
      { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" }
    ],
    hints: [
      "For each element, we want to compute the product of all elements to its left and all elements to its right.",
      "Create a prefix array storing running products from the left, and a suffix array from the right.",
      "Can you optimize the space complexity to O(1) auxiliary space by using the output array to accumulate prefix products, and then iterating backwards with a single suffix product variable?"
    ],
    editorial: {
      java: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        res[0] = 1;
        for (int i = 1; i < n; i++) {
            res[i] = res[i - 1] * nums[i - 1];
        }
        int right = 1;
        for (int i = n - 1; i >= 0; i--) {
            res[i] *= right;
            right *= nums[i];
        }
        return res;
    }
}`,
      javascript: `function productExceptSelf(nums) {
    const n = nums.length;
    const res = new Array(n).fill(1);
    for (let i = 1; i < n; i++) {
        res[i] = res[i - 1] * nums[i - 1];
    }
    let right = 1;
    for (let i = n - 1; i >= 0; i--) {
        res[i] *= right;
        right *= nums[i];
    }
    return res;
}`,
      explanation: "By doing a forward pass, we store the prefix product for each element. Then, in a backward pass, we multiply by the accumulated suffix product. This uses O(1) auxiliary space."
    }
  },
  {
    title: "Maximum Subarray",
    slug: "maximum-subarray",
    difficulty: "medium",
    topic: "arrays",
    pattern: "Kadane's Algorithm",
    description: "Given an integer array `nums`, find the subarray with the largest sum, and return its sum.",
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "The subarray [4,-1,2,1] has the largest sum = 6." }
    ],
    hints: [
      "If we have a negative prefix sum, adding it to current elements will only decrease their sum.",
      "Iterate through the array, keeping track of the current subarray sum. If it drops below zero, reset it to zero.",
      "Update a global maximum sum at each index."
    ],
    editorial: {
      java: `class Solution {
    public int maxSubArray(int[] nums) {
        int maxSoFar = nums[0];
        int currentMax = nums[0];
        for (int i = 1; i < nums.length; i++) {
            currentMax = Math.max(nums[i], currentMax + nums[i]);
            maxSoFar = Math.max(maxSoFar, currentMax);
        }
        return maxSoFar;
    }
}`,
      javascript: `function maxSubArray(nums) {
    let maxSoFar = nums[0];
    let currentMax = nums[0];
    for (let i = 1; i < nums.length; i++) {
        currentMax = Math.max(nums[i], currentMax + nums[i]);
        maxSoFar = Math.max(maxSoFar, currentMax);
    }
    return maxSoFar;
}`,
      explanation: "Kadane's algorithm keeps track of the maximum subarray sum ending at each index. We either append the current number to the existing subarray or start a new subarray from the current element."
    }
  },
  {
    title: "Maximum Product Subarray",
    slug: "maximum-product-subarray",
    difficulty: "medium",
    topic: "arrays",
    pattern: "Dynamic Programming / Min-Max tracking",
    description: "Given an integer array `nums`, find a subarray that has the largest product, and return the product.",
    examples: [
      { input: "nums = [2,3,-2,4]", output: "6", explanation: "[2,3] has the largest product = 6." },
      { input: "nums = [-2,0,-1]", output: "0" }
    ],
    hints: [
      "Unlike addition, multiplying two negative numbers can yield a large positive number.",
      "At each step, we must keep track of both the maximum product and the minimum product (which could be highly negative).",
      "When we encounter a negative number, the minimum and maximum products swap places."
    ],
    editorial: {
      java: `class Solution {
    public int maxProduct(int[] nums) {
        int maxVal = nums[0];
        int minVal = nums[0];
        int ans = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] < 0) {
                int temp = maxVal;
                maxVal = minVal;
                minVal = temp;
            }
            maxVal = Math.max(nums[i], maxVal * nums[i]);
            minVal = Math.min(nums[i], minVal * nums[i]);
            ans = Math.max(ans, maxVal);
        }
        return ans;
    }
}`,
      javascript: `function maxProduct(nums) {
    let maxVal = nums[0];
    let minVal = nums[0];
    let ans = nums[0];
    for (let i = 1; i < nums.length; i++) {
        if (nums[i] < 0) {
            let temp = maxVal;
            maxVal = minVal;
            minVal = temp;
        }
        maxVal = Math.max(nums[i], maxVal * nums[i]);
        minVal = Math.min(nums[i], minVal * nums[i]);
        ans = Math.max(ans, maxVal);
    }
    return ans;
}`,
      explanation: "We maintain both local maximum and minimum products because a negative number multiplied by the minimum product can become the new maximum product."
    }
  },
  {
    title: "Find Minimum in Rotated Sorted Array",
    slug: "find-minimum-in-rotated-sorted-array",
    difficulty: "medium",
    topic: "arrays",
    pattern: "Binary Search",
    description: "Suppose an array of length `n` sorted in ascending order is rotated between `1` and `n` times. Find the minimum element in this array.\n\nYou must write an algorithm that runs in `O(log N)` time.",
    examples: [
      { input: "nums = [3,4,5,1,2]", output: "1" },
      { input: "nums = [4,5,6,7,0,1,2]", output: "0" }
    ],
    hints: [
      "Any subsegment of a rotated sorted array will contain at least one sorted portion.",
      "Use binary search. Compare the middle element with the rightmost element.",
      "If mid is greater than right, the minimum must lie in the right half. Otherwise, it lies in the left half (including mid)."
    ],
    editorial: {
      java: `class Solution {
    public int findMin(int[] nums) {
        int left = 0, right = nums.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] > nums[right]) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }
        return nums[left];
    }
}`,
      javascript: `function findMin(nums) {
    let left = 0, right = nums.length - 1;
    while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] > nums[right]) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    return nums[left];
}`,
      explanation: "By comparing the middle value with the rightmost value, we can determine which half of the array is normally ordered and discard the other half, achieving O(log N) runtime."
    }
  },
  {
    title: "Search in Rotated Sorted Array",
    slug: "search-in-rotated-sorted-array",
    difficulty: "medium",
    topic: "arrays",
    pattern: "Binary Search",
    description: "Given a rotated sorted array `nums` of unique elements and a integer `target`, return the index of `target` if it is in `nums`, or `-1` if it is not.\n\nYou must write an algorithm with `O(log N)` runtime complexity.",
    examples: [
      { input: "nums = [4,5,6,7,0,1,2], target = 0", output: "4" },
      { input: "nums = [4,5,6,7,0,1,2], target = 3", output: "-1" }
    ],
    hints: [
      "Identify which side of mid is properly sorted.",
      "Check if target falls within the boundaries of the sorted half.",
      "If it does, search that half. Otherwise, search the opposite half."
    ],
    editorial: {
      java: `class Solution {
    public int search(int[] nums, int target) {
        int left = 0, right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;
            if (nums[left] <= nums[mid]) {
                if (target >= nums[left] && target < nums[mid]) {
                    right = mid - 1;
                } else {
                    left = mid + 1;
                }
            } else {
                if (target > nums[mid] && target <= nums[right]) {
                    left = mid + 1;
                } else {
                    right = mid - 1;
                }
            }
        }
        return -1;
    }
}`,
      javascript: `function search(nums, target) {
    let left = 0, right = nums.length - 1;
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) return mid;
        if (nums[left] <= nums[mid]) {
            if (target >= nums[left] && target < nums[mid]) {
                right = mid - 1;
            } else {
                left = mid + 1;
            }
        } else {
            if (target > nums[mid] && target <= nums[right]) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
    }
    return -1;
}`,
      explanation: "Even in a rotated array, one half (left-to-mid or mid-to-right) is always sorted. We find which half is sorted and check if target is inside its boundaries to decide which half to look next."
    }
  },
  {
    title: "3Sum",
    slug: "3sum",
    difficulty: "medium",
    topic: "arrays",
    pattern: "Two Pointers",
    description: "Given an integer array `nums`, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`.\n\nNotice that the solution set must not contain duplicate triplets.",
    examples: [
      { input: "nums = [-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" }
    ],
    hints: [
      "Can we sort the array first? Sorting makes it easier to skip duplicate elements.",
      "Fix the first element of the triplet, then use two pointers (left and right) to find the other two elements that sum to the negative of the first element.",
      "Be careful to skip duplicate values for the first element, left pointer, and right pointer to avoid duplicate triplets."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int left = i + 1, right = nums.length - 1;
            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (sum == 0) {
                    res.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    while (left < right && nums[left] == nums[left + 1]) left++;
                    while (left < right && nums[right] == nums[right - 1]) right--;
                    left++;
                    right--;
                } else if (sum < 0) {
                    left++;
                } else {
                    right--;
                }
            }
        }
        return res;
    }
}`,
      javascript: `function threeSum(nums) {
    nums.sort((a, b) => a - b);
    const res = [];
    for (let i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] === nums[i - 1]) continue;
        let left = i + 1, right = nums.length - 1;
        while (left < right) {
            const sum = nums[i] + nums[left] + nums[right];
            if (sum === 0) {
                res.push([nums[i], nums[left], nums[right]]);
                while (left < right && nums[left] === nums[left + 1]) left++;
                while (left < right && nums[right] === nums[right - 1]) right--;
                left++;
                right--;
            } else if (sum < 0) {
                left++;
            } else {
                right--;
            }
        }
    }
    return res;
}`,
      explanation: "By sorting and fixing one number, the problem reduces to 2Sum, which we solve in O(N) using two pointers. Skipping identical elements ensures unique triplets."
    }
  },
  {
    title: "Container With Most Water",
    slug: "container-with-most-water",
    difficulty: "medium",
    topic: "arrays",
    pattern: "Two Pointers",
    description: "You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i-th` line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.",
    examples: [
      { input: "height = [1,8,6,2,5,4,8,3,7]", output: "49" }
    ],
    hints: [
      "The amount of water is limited by the shorter line.",
      "Initialize two pointers, one at the start and one at the end of the array.",
      "Calculate the area, then move the pointer that points to the shorter line inward, as moving the taller line can never increase the height limited by the shorter line."
    ],
    editorial: {
      java: `class Solution {
    public int maxArea(int[] height) {
        int left = 0, right = height.length - 1;
        int max = 0;
        while (left < right) {
            int currentArea = Math.min(height[left], height[right]) * (right - left);
            max = Math.max(max, currentArea);
            if (height[left] < height[right]) {
                left++;
            } else {
                right--;
            }
        }
        return max;
    }
}`,
      javascript: `function maxArea(height) {
    let left = 0, right = height.length - 1;
    let max = 0;
    while (left < right) {
        const area = Math.min(height[left], height[right]) * (right - left);
        max = Math.max(max, area);
        if (height[left] < height[right]) {
            left++;
        } else {
            right--;
        }
    }
    return max;
}`,
      explanation: "Using two pointers at both ends, we greedily calculate the area. We always move the pointer pointing to the shorter vertical line inward because keeping the shorter line can never yield a larger area."
    }
  },

  // STRINGS (10)
  {
    title: "Valid Anagram",
    slug: "valid-anagram",
    difficulty: "easy",
    topic: "strings",
    pattern: "Frequency Array / Hash Map",
    description: "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.",
    examples: [
      { input: "s = 'anagram', t = 'nagaram'", output: "true" },
      { input: "s = 'rat', t = 'car'", output: "false" }
    ],
    hints: [
      "An anagram means the strings have the exact same characters with the exact same frequencies.",
      "Can we sort the strings and check if they are identical? This takes O(N log N) time.",
      "Can we use a frequency map or an array of size 26 (for lowercase English letters) to count characters in O(N) time?"
    ],
    editorial: {
      java: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) {
            counts[s.charAt(i) - 'a']++;
            counts[t.charAt(i) - 'a']--;
        }
        for (int count : counts) {
            if (count != 0) return false;
        }
        return true;
    }
}`,
      javascript: `function isAnagram(s, t) {
    if (s.length !== t.length) return false;
    const counts = {};
    for (const char of s) {
        counts[char] = (counts[char] || 0) + 1;
    }
    for (const char of t) {
        if (!counts[char]) return false;
        counts[char]--;
    }
    return true;
}`,
      explanation: "We verify character counts. In JavaScript, we use a hash map, and in Java, an array of size 26 is ideal for lowercase letters, enabling O(N) time and O(1) space."
    }
  },
  {
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    difficulty: "easy",
    topic: "strings",
    pattern: "Stack",
    description: "Given a string `s` containing just the characters `'(', ')', '{', '}', '['` and `']'`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
    examples: [
      { input: "s = '()[]{}'", output: "true" },
      { input: "s = '(]'", output: "false" }
    ],
    hints: [
      "Use a stack to store opening brackets.",
      "When we see a closing bracket, check if the top of the stack matches its corresponding opening bracket.",
      "If the stack is empty at the end, the string is valid."
    ],
    editorial: {
      java: `import java.util.Stack;

class Solution {
    public boolean isValid(String s) {
        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) return false;
                char open = stack.pop();
                if (c == ')' && open != '(') return false;
                if (c == '}' && open != '{') return false;
                if (c == ']' && open != '[') return false;
            }
        }
        return stack.isEmpty();
    }
}`,
      javascript: `function isValid(s) {
    const stack = [];
    const mapping = { ')': '(', '}': '{', ']': '[' };
    for (const char of s) {
        if (char in mapping) {
            const top = stack.pop();
            if (top !== mapping[char]) return false;
        } else {
            stack.push(char);
        }
    }
    return stack.length === 0;
}`,
      explanation: "A stack matches nested structures. We push opening brackets and pop/verify them when matching closing brackets are encountered."
    }
  },
  {
    title: "Valid Palindrome",
    slug: "valid-palindrome",
    difficulty: "easy",
    topic: "strings",
    pattern: "Two Pointers",
    description: "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string `s`, return `true` if it is a palindrome, or `false` otherwise.",
    examples: [
      { input: "s = 'A man, a plan, a canal: Panama'", output: "true", explanation: "'amanaplanacanalpanama' is a palindrome." }
    ],
    hints: [
      "Use two pointers, one starting at the beginning and the other at the end.",
      "Increment the left pointer and decrement the right pointer to skip non-alphanumeric characters.",
      "Compare the characters case-insensitively."
    ],
    editorial: {
      java: `class Solution {
    public boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(s.charAt(left))) left++;
            while (left < right && !Character.isLetterOrDigit(s.charAt(right))) right--;
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
}`,
      javascript: `function isPalindrome(s) {
    let left = 0, right = s.length - 1;
    const isAlphaNumeric = char => /[a-z0-9]/i.test(char);
    while (left < right) {
        while (left < right && !isAlphaNumeric(s[left])) left++;
        while (left < right && !isAlphaNumeric(s[right])) right--;
        if (s[left].toLowerCase() !== s[right].toLowerCase()) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}`,
      explanation: "Two pointers converge from the outsides inward, ignoring non-alphanumeric characters. This validates the palindrome condition in O(N) time and O(1) space."
    }
  },
  {
    title: "Longest Substring Without Repeating Characters",
    slug: "longest-substring-without-repeating-characters",
    difficulty: "medium",
    topic: "strings",
    pattern: "Sliding Window",
    description: "Given a string `s`, find the length of the longest substring without repeating characters.",
    examples: [
      { input: "s = 'abcabcbb'", output: "3", explanation: "The answer is 'abc', with the length of 3." }
    ],
    hints: [
      "A sliding window defined by two pointers (left and right) represents our current substring.",
      "Use a set/map to store characters in the current window.",
      "If the character at the right pointer is a duplicate, shrink the window from the left until there are no duplicate characters."
    ],
    editorial: {
      java: `import java.util.HashSet;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        HashSet<Character> set = new HashSet<>();
        int left = 0, max = 0;
        for (int right = 0; right < s.length(); right++) {
            while (set.contains(s.charAt(right))) {
                set.remove(s.charAt(left));
                left++;
            }
            set.add(s.charAt(right));
            max = Math.max(max, right - left + 1);
        }
        return max;
    }
}`,
      javascript: `function lengthOfLongestSubstring(s) {
    const set = new Set();
    let left = 0, max = 0;
    for (let right = 0; right < s.length; right++) {
        while (set.has(s[right])) {
            set.delete(s[left]);
            left++;
        }
        set.add(s[right]);
        max = Math.max(max, right - left + 1);
    }
    return max;
}`,
      explanation: "We expand our window by moving the right pointer and use a hash set to detect repeats. When a repeat is found, we shrink the window from the left until the duplicate character is removed."
    }
  },
  {
    title: "Longest Repeating Character Replacement",
    slug: "longest-repeating-character-replacement",
    difficulty: "medium",
    topic: "strings",
    pattern: "Sliding Window",
    description: "You are given a string `s` and an integer `k`. You can choose any character of the string and change it to any other uppercase English character. You can perform this operation at most `k` times.\n\nReturn the length of the longest substring containing the same letter you can get after performing the above operations.",
    examples: [
      { input: "s = 'ABAB', k = 2", output: "4", explanation: "Replace the two 'A's with 'B's or vice versa." }
    ],
    hints: [
      "The number of replacements needed in any window is `window_length - frequency_of_most_common_character`.",
      "If this count exceeds `k`, the current window is invalid and must be shrunk from the left.",
      "Maintain a frequency map of characters in the current window."
    ],
    editorial: {
      java: `class Solution {
    public int characterReplacement(String s, int k) {
        int[] counts = new int[26];
        int left = 0, maxFreq = 0, maxLen = 0;
        for (int right = 0; right < s.length(); right++) {
            counts[s.charAt(right) - 'A']++;
            maxFreq = Math.max(maxFreq, counts[s.charAt(right) - 'A']);
            if ((right - left + 1) - maxFreq > k) {
                counts[s.charAt(left) - 'A']--;
                left++;
            }
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}`,
      javascript: `function characterReplacement(s, k) {
    const counts = {};
    let left = 0, maxFreq = 0, maxLen = 0;
    for (let right = 0; right < s.length; right++) {
        const char = s[right];
        counts[char] = (counts[char] || 0) + 1;
        maxFreq = Math.max(maxFreq, counts[char]);
        if ((right - left + 1) - maxFreq > k) {
            counts[s[left]]--;
            left++;
        }
        maxLen = Math.max(maxLen, right - left + 1);
    }
    return maxLen;
}`,
      explanation: "We slide a window across the string. If the number of characters we need to change in the current window (length - frequency of the most frequent character) is greater than k, we shift the left boundary."
    }
  },
  {
    title: "Minimum Window Substring",
    slug: "minimum-window-substring",
    difficulty: "hard",
    topic: "strings",
    pattern: "Sliding Window / Two Pointers",
    description: "Given two strings `s` and `t` of lengths `m` and `n` respectively, return the minimum window substring of `s` such that every character in `t` (including duplicates) is included in the window. If there is no such substring, return the empty string `\"\"`.",
    examples: [
      { input: "s = 'ADOBECODEBANC', t = 'ABC'", output: "'BANC'" }
    ],
    hints: [
      "Use two pointers to create a sliding window.",
      "First expand the right pointer until the window contains all characters of `t`.",
      "Then, contract the left pointer as long as the window remains valid, updating the minimum window length."
    ],
    editorial: {
      java: `import java.util.HashMap;

class Solution {
    public String minWindow(String s, String t) {
        if (s.length() < t.length()) return "";
        HashMap<Character, Integer> tMap = new HashMap<>();
        for (char c : t.toCharArray()) tMap.put(c, tMap.getOrDefault(c, 0) + 1);
        HashMap<Character, Integer> windowMap = new HashMap<>();
        int left = 0, matched = 0, minLen = Integer.MAX_VALUE, start = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (tMap.containsKey(c)) {
                windowMap.put(c, windowMap.getOrDefault(c, 0) + 1);
                if (windowMap.get(c).intValue() == tMap.get(c).intValue()) matched++;
            }
            while (matched == tMap.size()) {
                if (right - left + 1 < minLen) {
                    minLen = right - left + 1;
                    start = left;
                }
                char leftChar = s.charAt(left);
                if (tMap.containsKey(leftChar)) {
                    if (windowMap.get(leftChar).intValue() == tMap.get(leftChar).intValue()) matched--;
                    windowMap.put(leftChar, windowMap.get(leftChar) - 1);
                }
                left++;
            }
        }
        return minLen == Integer.MAX_VALUE ? "" : s.substring(start, start + minLen);
    }
}`,
      javascript: `function minWindow(s, t) {
    if (s.length < t.length) return "";
    const tMap = {};
    for (const char of t) tMap[char] = (tMap[char] || 0) + 1;
    const windowMap = {};
    let left = 0, matched = 0, minLen = Infinity, start = 0;
    const required = Object.keys(tMap).length;
    for (let right = 0; right < s.length; right++) {
        const char = s[right];
        if (char in tMap) {
            windowMap[char] = (windowMap[char] || 0) + 1;
            if (windowMap[char] === tMap[char]) matched++;
        }
        while (matched === required) {
            if (right - left + 1 < minLen) {
                minLen = right - left + 1;
                start = left;
            }
            const leftChar = s[left];
            if (leftChar in tMap) {
                if (windowMap[leftChar] === tMap[leftChar]) matched--;
                windowMap[leftChar]--;
            }
            left++;
        }
    }
    return minLen === Infinity ? "" : s.substr(start, minLen);
}`,
      explanation: "Using two frequency tables, we expand the sliding window to cover all target characters, then contract it from the left to isolate the minimum containing boundary."
    }
  },
  {
    title: "Group Anagrams",
    slug: "group-anagrams",
    difficulty: "medium",
    topic: "strings",
    pattern: "Hash Map / Sorting",
    description: "Given an array of strings `strs`, group the anagrams together. You can return the answer in any order.",
    examples: [
      { input: "strs = ['eat','tea','tan','ate','nat','bat']", output: "[['bat'],['nat','nat'],['eat','tea','ate']]" }
    ],
    hints: [
      "All anagrams share the same sorted string.",
      "Categorize strings by their sorted signature as the key in a hash map.",
      "Can we optimize sorting? Count frequencies and use the frequency list as the key."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        for (String s : strs) {
            char[] chars = s.toCharArray();
            Arrays.sort(chars);
            String sorted = new String(chars);
            if (!map.containsKey(sorted)) map.put(sorted, new ArrayList<>());
            map.get(sorted).add(s);
        }
        return new ArrayList<>(map.values());
    }
}`,
      javascript: `function groupAnagrams(strs) {
    const map = {};
    for (const str of strs) {
        const sorted = str.split('').sort().join('');
        if (!map[sorted]) map[sorted] = [];
        map[sorted].push(str);
    }
    return Object.values(map);
}`,
      explanation: "Sorting each word produces a unique key for anagram groups. We map this key to a list of original words and return the values of the hash map."
    }
  },
  {
    title: "Palindromic Substrings",
    slug: "palindromic-substrings",
    difficulty: "medium",
    topic: "strings",
    pattern: "Two Pointers / Expand around center",
    description: "Given a string `s`, return the number of palindromic substrings in it.\n\nA string is a palindrome when it reads the same backward as forward. A substring is a contiguous sequence of characters within the string.",
    examples: [
      { input: "s = 'abc'", output: "3", explanation: "'a', 'b', 'c'" },
      { input: "s = 'aaa'", output: "6", explanation: "'a', 'a', 'a', 'aa', 'aa', 'aaa'" }
    ],
    hints: [
      "Instead of checking all O(N^2) substrings, can we expand outward from potential centers?",
      "For a string of length N, there are 2N - 1 possible centers (single characters and gaps between adjacent characters).",
      "Expand from each center as long as the left and right characters match, incrementing our count."
    ],
    editorial: {
      java: `class Solution {
    public int countSubstrings(String s) {
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            count += expand(s, i, i);     // Odd length
            count += expand(s, i, i + 1); // Even length
        }
        return count;
    }
    private int expand(String s, int left, int right) {
        int count = 0;
        while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {
            count++;
            left--;
            right++;
        }
        return count;
    }
}`,
      javascript: `function countSubstrings(s) {
    let count = 0;
    function expand(l, r) {
        let cnt = 0;
        while (l >= 0 && r < s.length && s[l] === s[r]) {
            cnt++;
            l--;
            r++;
        }
        return cnt;
    }
    for (let i = 0; i < s.length; i++) {
        count += expand(i, i);
        count += expand(i, i + 1);
    }
    return count;
}`,
      explanation: "By treating each index (and space between indices) as a palindrome center and expanding outward, we find all valid substrings in O(N^2) time and O(1) space."
    }
  },
  {
    title: "Longest Palindromic Substring",
    slug: "longest-palindromic-substring",
    difficulty: "medium",
    topic: "strings",
    pattern: "Two Pointers / Expand around center",
    description: "Given a string `s`, return the longest palindromic substring in `s`.",
    examples: [
      { input: "s = 'babad'", output: "'bab' or 'aba'" }
    ],
    hints: [
      "This is very similar to 'Palindromic Substrings'. Can we use the center expansion method?",
      "Expand around centers and track the boundaries of the longest palindrome encountered.",
      "Alternatively, can you solve it using Dynamic Programming with a table `dp[i][j]` representing if `s[i...j]` is a palindrome?"
    ],
    editorial: {
      java: `class Solution {
    public String longestPalindrome(String s) {
        if (s == null || s.length() < 1) return "";
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            int len1 = expand(s, i, i);
            int len2 = expand(s, i, i + 1);
            int len = Math.max(len1, len2);
            if (len > end - start) {
                start = i - (len - 1) / 2;
                end = i + len / 2;
            }
        }
        return s.substring(start, end + 1);
    }
    private int expand(String s, int left, int right) {
        while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {
            left--;
            right++;
        }
        return right - left - 1;
    }
}`,
      javascript: `function longestPalindrome(s) {
    if (!s || s.length < 1) return "";
    let start = 0, end = 0;
    function expand(l, r) {
        while (l >= 0 && r < s.length && s[l] === s[r]) {
            l--;
            r++;
        }
        return r - l - 1;
    }
    for (let i = 0; i < s.length; i++) {
        const len1 = expand(i, i);
        const len2 = expand(i, i + 1);
        const len = Math.max(len1, len2);
        if (len > end - start) {
            start = i - Math.floor((len - 1) / 2);
            end = i + Math.floor(len / 2);
        }
    }
    return s.substring(start, end + 1);
}`,
      explanation: "By centering expansions at each index and gap, we can identify and retrieve the longest matching boundaries in O(N^2) time and O(1) space."
    }
  },
  {
    title: "Encode and Decode Strings",
    slug: "encode-and-decode-strings",
    difficulty: "medium",
    topic: "strings",
    pattern: "Design / Parsing",
    description: "Design an algorithm to encode a list of strings to a single string. The encoded string is then sent over the network and is decoded back to the original list of strings.",
    examples: [
      { input: "dummy_input = ['hello','world']", output: "['hello','world']" }
    ],
    hints: [
      "You cannot just join the strings using a simple delimiter, since the delimiter itself could be part of the input strings.",
      "How about prefixing each string with its length, followed by a special separator (like `#`)?",
      "During decoding, parse the number representing length, skip the separator, read that many characters, and repeat."
    ],
    editorial: {
      java: `import java.util.*;

public class Codec {
    public String encode(List<String> strs) {
        StringBuilder sb = new StringBuilder();
        for (String s : strs) {
            sb.append(s.length()).append("#").append(s);
        }
        return sb.toString();
    }
    public List<String> decode(String s) {
        List<String> res = new ArrayList<>();
        int i = 0;
        while (i < s.length()) {
            int j = i;
            while (s.charAt(j) != '#') j++;
            int len = Integer.parseInt(s.substring(i, j));
            res.add(s.substring(j + 1, j + 1 + len));
            i = j + 1 + len;
        }
        return res;
    }
}`,
      javascript: `class Codec {
    encode(strs) {
        return strs.map(s => \`\${s.length}#\${s}\`).join('');
    }
    decode(s) {
        const res = [];
        let i = 0;
        while (i < s.length) {
            let j = i;
            while (s[j] !== '#') j++;
            const len = parseInt(s.substring(i, j), 10);
            res.push(s.substring(j + 1, j + 1 + len));
            i = j + 1 + len;
        }
        return res;
    }
}`,
      explanation: "Using length-prefixed encoding (e.g., '5#hello') ensures we can handle any characters, including delimiters, in the original string during decode operations."
    }
  },

  // TREES (8)
  {
    title: "Invert Binary Tree",
    slug: "invert-binary-tree",
    difficulty: "easy",
    topic: "trees",
    pattern: "DFS / Recursion",
    description: "Given the root of a binary tree, invert the tree (swap left and right child nodes recursively), and return its root.",
    examples: [
      { input: "root = [4,2,7,1,3,6,9]", output: "[4,7,2,9,6,3,1]" }
    ],
    hints: [
      "Think recursively. What is the base case? An empty node return null.",
      "For a given node, swap its left and right children.",
      "Recursively invert the left subtree and the right subtree."
    ],
    editorial: {
      java: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode temp = root.left;
        root.left = invertTree(root.right);
        root.right = invertTree(temp);
        return root;
    }
}`,
      javascript: `function invertTree(root) {
    if (!root) return null;
    const temp = root.left;
    root.left = invertTree(root.right);
    root.right = invertTree(temp);
    return root;
}`,
      explanation: "We recursively traverse the binary tree, swapping the left and right children of each node bottom-up, completing the operation in O(N) time."
    }
  },
  {
    title: "Maximum Depth of Binary Tree",
    slug: "maximum-depth-of-binary-tree",
    difficulty: "easy",
    topic: "trees",
    pattern: "DFS / Recursion",
    description: "Given the root of a binary tree, return its maximum depth.\n\nA binary tree's maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.",
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "3" }
    ],
    hints: [
      "Base case: if root is null, depth is 0.",
      "The depth of a tree is 1 + the maximum of the depths of its left and right subtrees.",
      "Can you also write an iterative version using Level Order Traversal (BFS)?"
    ],
    editorial: {
      java: `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
      javascript: `function maxDepth(root) {
    if (!root) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
      explanation: "Using standard recursive Depth-First Search, we query the maximum depth of both branches, add one for the current node level, and bubble the result to the root."
    }
  },
  {
    title: "Same Tree",
    slug: "same-tree",
    difficulty: "easy",
    topic: "trees",
    pattern: "DFS / Recursion",
    description: "Given the roots of two binary trees `p` and `q`, write a function to check if they are the same or not.\n\nTwo binary trees are considered the same if they are structurally identical, and the nodes have the same value.",
    examples: [
      { input: "p = [1,2,3], q = [1,2,3]", output: "true" }
    ],
    hints: [
      "If both nodes are null, they are identical.",
      "If one node is null and the other is not, or if their values differ, they are not identical.",
      "Recursively check if `p.left` is identical to `q.left`, and `p.right` to `q.right`."
    ],
    editorial: {
      java: `class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null) return false;
        if (p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`,
      javascript: `function isSameTree(p, q) {
    if (!p && !q) return true;
    if (!p || !q) return false;
    if (p.val !== q.val) return false;
    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`,
      explanation: "We perform a simultaneous tree walk (pre-order DFS). If structural differences or value mismatches occur, the recursion returns false."
    }
  },
  {
    title: "Subtree of Another Tree",
    slug: "subtree-of-another-tree",
    difficulty: "easy",
    topic: "trees",
    pattern: "DFS / Recursion",
    description: "Given the roots of two binary trees `root` and `subRoot`, return `true` if there is a subtree of `root` with the same structure and node values of `subRoot`, and `false` otherwise.",
    examples: [
      { input: "root = [3,4,5,1,2], subRoot = [4,1,2]", output: "true" }
    ],
    hints: [
      "Write a helper function `isSameTree` to check if two trees are completely identical.",
      "The subtree can be identical to the main tree itself.",
      "Recursively check if `subRoot` is a subtree of `root.left` or `root.right`."
    ],
    editorial: {
      java: `class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        if (root == null) return false;
        if (isSame(root, subRoot)) return true;
        return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
    }
    private boolean isSame(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null) return false;
        return p.val == q.val && isSame(p.left, q.left) && isSame(p.right, q.right);
    }
}`,
      javascript: `function isSubtree(root, subRoot) {
    if (!root) return false;
    if (isSame(root, subRoot)) return true;
    return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}
function isSame(p, q) {
    if (!p && !q) return true;
    if (!p || !q) return false;
    return p.val === q.val && isSame(p.left, q.left) && isSame(p.right, q.right);
}`,
      explanation: "For every node in the primary tree, we check if the tree starting from that node is identical to the subRoot tree using a preorder comparison."
    }
  },
  {
    title: "Lowest Common Ancestor of a Binary Search Tree",
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    difficulty: "medium",
    topic: "trees",
    pattern: "BST Traversal",
    description: "Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes `p` and `q`.\n\nThe LCA is defined as the lowest node in T that has both p and q as descendants.",
    examples: [
      { input: "root = [6,2,8,0,4,7,9], p = 2, q = 8", output: "6" }
    ],
    hints: [
      "Make use of the Binary Search Tree property: left elements are smaller, right elements are larger.",
      "If both `p` and `q` are smaller than root, the LCA must be in the left subtree.",
      "If both are larger, it lies in the right subtree. If they split (one is smaller, one is larger) or one matches the root, the current root is the LCA."
    ],
    editorial: {
      java: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        while (root != null) {
            if (p.val < root.val && q.val < root.val) {
                root = root.left;
            } else if (p.val > root.val && q.val > root.val) {
                root = root.right;
            } else {
                return root;
            }
        }
        return null;
    }
}`,
      javascript: `function lowestCommonAncestor(root, p, q) {
    while (root) {
        if (p.val < root.val && q.val < root.val) {
            root = root.left;
        } else if (p.val > root.val && q.val > root.val) {
            root = root.right;
        } else {
            return root;
        }
    }
    return null;
}`,
      explanation: "Leveraging the BST property, we walk down the tree. The split point (where one value is smaller and one is larger than root) is the lowest common ancestor."
    }
  },
  {
    title: "Binary Tree Level Order Traversal",
    slug: "binary-tree-level-order-traversal",
    difficulty: "medium",
    topic: "trees",
    pattern: "BFS / Queue",
    description: "Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).",
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "[[3],[9,20],[15,7]]" }
    ],
    hints: [
      "We want to traverse the tree level by level. This requires Breadth-First Search (BFS).",
      "Use a queue to store nodes. Keep track of the queue size at each step to process nodes level by level.",
      "Pop nodes, store their values in a level list, and add their children to the queue."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.add(node.left);
                if (node.right != null) q.add(node.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
      javascript: `function levelOrder(root) {
    const res = [];
    if (!root) return res;
    const queue = [root];
    while (queue.length > 0) {
        const size = queue.length;
        const level = [];
        for (let i = 0; i < size; i++) {
            const node = queue.shift();
            level.push(node.val);
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
        res.push(level);
    }
    return res;
}`,
      explanation: "Using a queue for BFS, we track the size of the queue at the start of each level iteration. This allows us to group values by depth level."
    }
  },
  {
    title: "Validate Binary Search Tree",
    slug: "validate-binary-search-tree",
    difficulty: "medium",
    topic: "trees",
    pattern: "DFS / In-order Walk",
    description: "Given the root of a binary tree, determine if it is a valid binary search tree (BST).\n\nA valid BST is defined as follows:\n- The left subtree of a node contains only nodes with keys less than the node's key.\n- The right subtree of a node contains only nodes with keys greater than the node's key.\n- Both the left and right subtrees must also be binary search trees.",
    examples: [
      { input: "root = [2,1,3]", output: "true" },
      { input: "root = [5,1,4,null,null,3,6]", output: "false" }
    ],
    hints: [
      "A common trap is only checking if left.val < root.val and right.val > root.val. All descendants on the left must be smaller than the root value.",
      "Pass min and max boundaries down the recursion tree to constrain node values.",
      "Alternatively, perform an In-order traversal. The values in a valid BST's in-order walk must be strictly increasing."
    ],
    editorial: {
      java: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return validate(root, null, null);
    }
    private boolean validate(TreeNode node, Integer min, Integer max) {
        if (node == null) return true;
        if ((min != null && node.val <= min) || (max != null && node.val >= max)) {
            return false;
        }
        return validate(node.left, min, node.val) && validate(node.right, node.val, max);
    }
}`,
      javascript: `function isValidBST(root) {
    function validate(node, min, max) {
        if (!node) return true;
        if ((min !== null && node.val <= min) || (max !== null && node.val >= max)) {
            return false;
        }
        return validate(node.left, min, node.val) && validate(node.right, node.val, max);
    }
    return validate(root, null, null);
}`,
      explanation: "We validate tree intervals recursively. Left subtrees inherit the current value as max bound, while right subtrees inherit it as min bound."
    }
  },
  {
    title: "Binary Tree Maximum Path Sum",
    slug: "binary-tree-maximum-path-sum",
    difficulty: "hard",
    topic: "trees",
    pattern: "DFS / Postorder Recursion",
    description: "A path in a binary tree is a sequence of nodes where each pair of adjacent nodes has an edge connecting them. A node can only appear once in the path. Return the maximum path sum of any non-empty path.",
    examples: [
      { input: "root = [-10,9,20,null,null,15,7]", output: "42", explanation: "The path is 15 -> 20 -> 7, sum = 15 + 20 + 7 = 42." }
    ],
    hints: [
      "For any node, the maximum path sum that splits at this node is `val + left_max_gain + right_max_gain`.",
      "The value returned back to the parent can only extend one side: `val + max(left_max_gain, right_max_gain)`.",
      "Use a global variable to track the max path sum, and ignore negative gains by using `max(0, gain)`."
    ],
    editorial: {
      java: `class Solution {
    private int max = Integer.MIN_VALUE;
    public int maxPathSum(TreeNode root) {
        dfs(root);
        return max;
    }
    private int dfs(TreeNode root) {
        if (root == null) return 0;
        int left = Math.max(0, dfs(root.left));
        int right = Math.max(0, dfs(root.right));
        max = Math.max(max, root.val + left + right);
        return root.val + Math.max(left, right);
    }
}`,
      javascript: `function maxPathSum(root) {
    let max = -Infinity;
    function dfs(node) {
        if (!node) return 0;
        const left = Math.max(0, dfs(node.left));
        const right = Math.max(0, dfs(node.right));
        max = Math.max(max, node.val + left + right);
        return node.val + Math.max(left, right);
    }
    dfs(root);
    return max;
}`,
      explanation: "Post-order traversal computes the single-path max sum for parent nodes, while updating a global tracker with potential double-branch splits at each subtree root."
    }
  },

  // GRAPHS (8)
  {
    title: "Number of Islands",
    slug: "number-of-islands",
    difficulty: "medium",
    topic: "graphs",
    pattern: "BFS / DFS",
    description: "Given an `m x n` 2D binary grid `grid` which represents a map of `'1'`s (land) and `'0'`s (water), return the number of islands.\n\nAn island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.",
    examples: [
      { input: "grid = [['1','1','0'],['1','1','0'],['0','0','0']]", output: "1" }
    ],
    hints: [
      "This grid is an implicit graph where each land cell '1' is a node connected to adjacent land cells.",
      "Iterate through each cell. When you hit a '1', trigger a BFS or DFS traversal to sink (convert '1's to '0's) all connected land cells.",
      "Count how many traversals are triggered. Each traversal represents an island."
    ],
    editorial: {
      java: `class Solution {
    public int numIslands(char[][] grid) {
        if (grid == null || grid.length == 0) return 0;
        int count = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == '1') {
                    count++;
                    dfs(grid, r, c);
                }
            }
        }
        return count;
    }
    private void dfs(char[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] == '0') return;
        grid[r][c] = '0';
        dfs(grid, r + 1, c);
        dfs(grid, r - 1, c);
        dfs(grid, r, c + 1);
        dfs(grid, r, c - 1);
    }
}`,
      javascript: `function numIslands(grid) {
    if (!grid || grid.length === 0) return 0;
    let count = 0;
    function dfs(r, c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] === '0') return;
        grid[r][c] = '0';
        dfs(r + 1, c);
        dfs(r - 1, c);
        dfs(r, c + 1);
        dfs(r, c - 1);
    }
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
            if (grid[r][c] === '1') {
                count++;
                dfs(r, c);
            }
        }
    }
    return count;
}`,
      explanation: "By scanning the grid, each '1' represents the start of a new island. DFS recursively flips adjacent lands to '0' (sink) to avoid re-counting."
    }
  },
  {
    title: "Clone Graph",
    slug: "clone-graph",
    difficulty: "medium",
    topic: "graphs",
    pattern: "DFS / BFS / Hash Map",
    description: "Given a reference of a node in a connected undirected graph, return a deep copy (clone) of the graph.",
    examples: [
      { input: "adjList = [[2,4],[1,3],[2,4],[1,3]]", output: "[[2,4],[1,3],[2,4],[1,3]]" }
    ],
    hints: [
      "Use a hash map to map the original nodes to their corresponding cloned nodes.",
      "This hash map also serves as a visited set to avoid cycles and infinite loops.",
      "Start a DFS/BFS traversal from the initial node. Create copies and populate their neighbors recursively."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    private HashMap<Node, Node> map = new HashMap<>();
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (map.containsKey(node)) return map.get(node);
        Node clone = new Node(node.val, new ArrayList<>());
        map.put(node, clone);
        for (Node neighbor : node.neighbors) {
            clone.neighbors.add(cloneGraph(neighbor));
        }
        return clone;
    }
}`,
      javascript: `function cloneGraph(node) {
    if (!node) return null;
    const map = new Map();
    function dfs(curr) {
        if (map.has(curr)) return map.get(curr);
        const clone = { val: curr.val, neighbors: [] };
        map.set(curr, clone);
        for (const neighbor of curr.neighbors) {
            clone.neighbors.push(dfs(neighbor));
        }
        return clone;
    }
    return dfs(node);
}`,
      explanation: "DFS/BFS traverses the graph. We map original nodes to clones. When reaching an already cloned node, we retrieve it from the map, ensuring structure integrity and preventing cycles."
    }
  },
  {
    title: "Course Schedule",
    slug: "course-schedule",
    difficulty: "medium",
    topic: "graphs",
    pattern: "Topological Sort / Cycle Detection",
    description: "There are a total of `numCourses` courses you have to take, labeled from `0` to `numCourses - 1`. You are given an array `prerequisites` where `prerequisites[i] = [a, b]` indicates you must take course `b` first if you want to take course `a`.\n\nReturn `true` if you can finish all courses. Otherwise, return `false`.",
    examples: [
      { input: "numCourses = 2, prerequisites = [[1,0]]", output: "true" },
      { input: "numCourses = 2, prerequisites = [[1,0],[0,1]]", output: "false" }
    ],
    hints: [
      "This problem can be modeled as detecting cycles in a directed graph.",
      "If a cycle exists, it is impossible to finish all courses.",
      "Use topological sort (Kahn's Algorithm with in-degrees) or DFS cycle detection."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] inDegree = new int[numCourses];
        for (int[] pre : prerequisites) {
            adj.get(pre[1]).add(pre[0]);
            inDegree[pre[0]]++;
        }
        Queue<Integer> q = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (inDegree[i] == 0) q.add(i);
        }
        int count = 0;
        while (!q.isEmpty()) {
            int curr = q.poll();
            count++;
            for (int next : adj.get(curr)) {
                inDegree[next]--;
                if (inDegree[next] == 0) q.add(next);
            }
        }
        return count == numCourses;
    }
}`,
      javascript: `function canFinish(numCourses, prerequisites) {
    const adj = Array.from({ length: numCourses }, () => []);
    const inDegree = new Array(numCourses).fill(0);
    for (const [course, pre] of prerequisites) {
        adj[pre].push(course);
        inDegree[course]++;
    }
    const queue = [];
    for (let i = 0; i < numCourses; i++) {
        if (inDegree[i] === 0) queue.push(i);
    }
    let count = 0;
    while (queue.length > 0) {
        const curr = queue.shift();
        count++;
        for (const next of adj[curr]) {
            inDegree[next]--;
            if (inDegree[next] === 0) queue.push(next);
        }
    }
    return count === numCourses;
}`,
      explanation: "Using Kahn's Algorithm, we run a topological sort by iteratively removing nodes with an in-degree of 0. If we cannot traverse all nodes, a dependency cycle exists."
    }
  },
  {
    title: "Pacific Atlantic Water Flow",
    slug: "pacific-atlantic-water-flow",
    difficulty: "medium",
    topic: "graphs",
    pattern: "DFS / BFS",
    description: "There is an `m x n` rectangular island that borders both the Pacific Ocean and Atlantic Ocean. Rainwater can flow to neighboring cells in 4 directions if the height is less than or equal to the current cell.\n\nReturn a list of grid coordinates where rainwater can flow to both oceans.",
    examples: [
      { input: "heights = [[1,2],[2,3]]", output: "[[0,1],[1,0],[1,1]]" }
    ],
    hints: [
      "Instead of checking where water flows down, search backwards. Where can water flow up from the ocean edges?",
      "Pacific borders the top and left edges; Atlantic borders bottom and right.",
      "Run DFS/BFS from Pacific edges and Atlantic edges. Cells visited by both searches are the answer."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        List<List<Integer>> res = new ArrayList<>();
        if (heights == null || heights.length == 0) return res;
        int m = heights.length, n = heights[0].length;
        boolean[][] pacific = new boolean[m][n];
        boolean[][] atlantic = new boolean[m][n];
        for (int i = 0; i < m; i++) {
            dfs(heights, pacific, i, 0, heights[i][0]);
            dfs(heights, atlantic, i, n - 1, heights[i][n - 1]);
        }
        for (int j = 0; j < n; j++) {
            dfs(heights, pacific, 0, j, heights[0][j]);
            dfs(heights, atlantic, m - 1, j, heights[m - 1][j]);
        }
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (pacific[i][j] && atlantic[i][j]) {
                    res.add(Arrays.asList(i, j));
                }
            }
        }
        return res;
    }
    private void dfs(int[][] h, boolean[][] ocean, int r, int c, int prev) {
        if (r < 0 || c < 0 || r >= h.length || c >= h[0].length || ocean[r][c] || h[r][c] < prev) return;
        ocean[r][c] = true;
        dfs(h, ocean, r + 1, c, h[r][c]);
        dfs(h, ocean, r - 1, c, h[r][c]);
        dfs(h, ocean, r, c + 1, h[r][c]);
        dfs(h, ocean, r, c - 1, h[r][c]);
    }
}`,
      javascript: `function pacificAtlantic(heights) {
    const res = [];
    if (!heights || heights.length === 0) return res;
    const m = heights.length, n = heights[0].length;
    const pacific = Array.from({ length: m }, () => new Array(n).fill(false));
    const atlantic = Array.from({ length: m }, () => new Array(n).fill(false));
    function dfs(r, c, ocean, prev) {
        if (r < 0 || c < 0 || r >= m || c >= n || ocean[r][c] || heights[r][c] < prev) return;
        ocean[r][c] = true;
        dfs(r + 1, c, ocean, heights[r][c]);
        dfs(r - 1, c, ocean, heights[r][c]);
        dfs(r, c + 1, ocean, heights[r][c]);
        dfs(r, c - 1, ocean, heights[r][c]);
    }
    for (let i = 0; i < m; i++) {
        dfs(i, 0, pacific, heights[i][0]);
        dfs(i, n - 1, atlantic, heights[i][n - 1]);
    }
    for (let j = 0; j < n; j++) {
        dfs(0, j, pacific, heights[0][j]);
        dfs(m - 1, j, atlantic, heights[m - 1][j]);
    }
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (pacific[i][j] && atlantic[i][j]) {
                res.push([i, j]);
            }
        }
    }
    return res;
}`,
      explanation: "Instead of mapping downstream flows for each node (O(M^2 N^2)), we trace flows upwards starting from the oceans (O(MN)), taking the intersection of reachable cells."
    }
  },
  {
    title: "Longest Consecutive Sequence",
    slug: "longest-consecutive-sequence",
    difficulty: "medium",
    topic: "graphs",
    pattern: "Hash Set / Union Find",
    description: "Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence.\n\nYou must write an algorithm that runs in `O(N)` time.",
    examples: [
      { input: "nums = [100,4,200,1,3,2]", output: "4", explanation: "The longest consecutive elements sequence is [1, 2, 3, 4]. Therefore its length is 4." }
    ],
    hints: [
      "Can we use a set to look up elements in O(1) time?",
      "To find the start of a consecutive sequence, check if `num - 1` exists in the set.",
      "If it does not, this is the start of a new sequence. Walk forward count `num + 1`, `num + 2`... to find the length."
    ],
    editorial: {
      java: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int num : nums) set.add(num);
        int max = 0;
        for (int num : nums) {
            if (!set.contains(num - 1)) {
                int curr = num;
                int len = 1;
                while (set.contains(curr + 1)) {
                    curr++;
                    len++;
                }
                max = Math.max(max, len);
            }
        }
        return max;
    }
}`,
      javascript: `function longestConsecutive(nums) {
    const set = new Set(nums);
    let max = 0;
    for (const num of nums) {
        if (!set.has(num - 1)) {
            let curr = num;
            let len = 1;
            while (set.has(curr + 1)) {
                curr++;
                len++;
            }
            max = Math.max(max, len);
        }
    }
    return max;
}`,
      explanation: "Using a Set, we identify the 'start' of a sequence (any value x where x-1 is absent) and iterate from there. Since each number is touched at most twice, time complexity remains O(N)."
    }
  },
  {
    title: "Alien Dictionary",
    slug: "alien-dictionary",
    difficulty: "hard",
    topic: "graphs",
    pattern: "Topological Sort / Post-order DFS",
    description: "There is a new alien language that uses the English alphabet. However, the order of the letters is unknown to you. You are given a list of strings `words` from the alien language's dictionary, where the strings in `words` are sorted lexicographically. Return a string of the unique letters in the new alien language sorted in lexicographically increasing order. If there is no solution, return `\"\"`.",
    examples: [
      { input: "words = ['wrt','wrf','er','ett','rftt']", output: "'wertf'" }
    ],
    hints: [
      "Compare adjacent words in the list to determine character order relations (e.g. if 'wrt' comes before 'wrf', then 't' -> 'f').",
      "Construct a directed graph with characters as nodes and order relations as edges.",
      "Check for cycles. If a cycle exists, return empty. Else, perform topological sort."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public String alienOrder(String[] words) {
        Map<Character, Set<Character>> adj = new HashMap<>();
        Map<Character, Integer> inDegree = new HashMap<>();
        for (String w : words) {
            for (char c : w.toCharArray()) {
                adj.putIfAbsent(c, new HashSet<>());
                inDegree.putIfAbsent(c, 0);
            }
        }
        for (int i = 0; i < words.length - 1; i++) {
            String w1 = words[i], w2 = words[i + 1];
            if (w1.length() > w2.length() && w1.startsWith(w2)) return "";
            int len = Math.min(w1.length(), w2.length());
            for (int j = 0; j < len; j++) {
                char c1 = w1.charAt(j), c2 = w2.charAt(j);
                if (c1 != c2) {
                    if (!adj.get(c1).contains(c2)) {
                        adj.get(c1).add(c2);
                        inDegree.put(c2, inDegree.get(c2) + 1);
                    }
                    break;
                }
            }
        }
        Queue<Character> q = new LinkedList<>();
        for (char c : inDegree.keySet()) {
            if (inDegree.get(c) == 0) q.add(c);
        }
        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) {
            char curr = q.poll();
            sb.append(curr);
            for (char next : adj.get(curr)) {
                inDegree.put(next, inDegree.get(next) - 1);
                if (inDegree.get(next) == 0) q.add(next);
            }
        }
        return sb.length() == inDegree.size() ? sb.toString() : "";
    }
}`,
      javascript: `function alienOrder(words) {
    const adj = {};
    const inDegree = {};
    for (const w of words) {
        for (const char of w) {
            adj[char] = new Set();
            inDegree[char] = 0;
        }
    }
    for (let i = 0; i < words.length - 1; i++) {
        const w1 = words[i], w2 = words[i + 1];
        if (w1.length > w2.length && w1.startsWith(w2)) return "";
        const len = Math.min(w1.length, w2.length);
        for (let j = 0; j < len; j++) {
            const c1 = w1[j], c2 = w2[j];
            if (c1 !== c2) {
                if (!adj[c1].has(c2)) {
                    adj[c1].add(c2);
                    inDegree[c2]++;
                }
                break;
            }
        }
    }
    const queue = [];
    for (const char in inDegree) {
        if (inDegree[char] === 0) queue.push(char);
    }
    let res = "";
    while (queue.length > 0) {
        const curr = queue.shift();
        res += curr;
        for (const next of adj[curr]) {
            inDegree[next]--;
            if (inDegree[next] === 0) queue.push(next);
        }
    }
    return res.length === Object.keys(inDegree).length ? res : "";
}`,
      explanation: "Lexicographically sorted words reveal order dependencies. We extract these into a directed graph and run Kahn's algorithm topological sort. Mismatches or remaining edges indicate cycles."
    }
  },
  {
    title: "Graph Valid Tree",
    slug: "graph-valid-tree",
    difficulty: "medium",
    topic: "graphs",
    pattern: "Union Find / DFS",
    description: "Given `n` nodes labeled from `0` to `n - 1` and a list of undirected edges, write a function to check whether these edges make up a valid tree.",
    examples: [
      { input: "n = 5, edges = [[0,1],[0,2],[0,3],[1,4]]", output: "true" }
    ],
    hints: [
      "A valid tree must satisfy two conditions: it has no cycles, and it is fully connected.",
      "Alternatively, a valid tree must have exactly `n - 1` edges and be fully connected (or cycle-free).",
      "Use DFS starting from node 0 to visit all nodes, or use Union Find. If an edge connects two already unioned nodes, a cycle is present."
    ],
    editorial: {
      java: `class Solution {
    public boolean validTree(int n, int[][] edges) {
        if (edges.length != n - 1) return false;
        int[] parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        for (int[] edge : edges) {
            int p1 = find(parent, edge[0]);
            int p2 = find(parent, edge[1]);
            if (p1 == p2) return false; // Cycle detected
            parent[p1] = p2;
        }
        return true;
    }
    private int find(int[] p, int i) {
        if (p[i] == i) return i;
        return p[i] = find(p, p[i]);
    }
}`,
      javascript: `function validTree(n, edges) {
    if (edges.length !== n - 1) return false;
    const parent = Array.from({ length: n }, (_, i) => i);
    function find(i) {
        if (parent[i] === i) return i;
        return parent[i] = find(parent[i]);
    }
    for (const [u, v] of edges) {
        const root1 = find(u);
        const root2 = find(v);
        if (root1 === root2) return false;
        parent[root1] = root2;
    }
    return true;
}`,
      explanation: "A graph is a tree if and only if it has n - 1 edges and contains no cycles. Union Find checks for cycles and connectivity in O(N alpha(N)) time."
    }
  },
  {
    title: "Number of Connected Components in an Undirected Graph",
    slug: "number-of-connected-components-in-an-undirected-graph",
    difficulty: "medium",
    topic: "graphs",
    pattern: "Union Find / DFS",
    description: "Given `n` nodes and a list of undirected edges, return the number of connected components in the graph.",
    examples: [
      { input: "n = 5, edges = [[0,1],[1,2],[3,4]]", output: "2" }
    ],
    hints: [
      "Initialize count as `n` representing all isolated nodes.",
      "Iterate through the edges. For each edge, union the two nodes.",
      "If the union is successful (nodes were in separate components), decrement the component count."
    ],
    editorial: {
      java: `class Solution {
    public int countComponents(int n, int[][] edges) {
        int[] parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int count = n;
        for (int[] edge : edges) {
            int r1 = find(parent, edge[0]);
            int r2 = find(parent, edge[1]);
            if (r1 != r2) {
                parent[r1] = r2;
                count--;
            }
        }
        return count;
    }
    private int find(int[] p, int i) {
        if (p[i] == i) return i;
        return p[i] = find(p, p[i]);
    }
}`,
      javascript: `function countComponents(n, edges) {
    const parent = Array.from({ length: n }, (_, i) => i);
    let count = n;
    function find(i) {
        if (parent[i] === i) return i;
        return parent[i] = find(parent[i]);
    }
    for (const [u, v] of edges) {
        const r1 = find(u);
        const r2 = find(v);
        if (r1 !== r2) {
            parent[r1] = r2;
            count--;
        }
    }
    return count;
}`,
      explanation: "Using disjoint-set (Union-Find) with path compression, we merge sets linked by edges. The final number of independent sets is our component count."
    }
  },

  // DYNAMIC PROGRAMMING (8)
  {
    title: "Climbing Stairs",
    slug: "climbing-stairs",
    difficulty: "easy",
    topic: "dp",
    pattern: "Dynamic Programming / Fibonacci",
    description: "You are climbing a staircase. It takes `n` steps to reach the top. Each time you can either climb `1` or `2` steps. In how many distinct ways can you climb to the top?",
    examples: [
      { input: "n = 3", output: "3", explanation: "1+1+1, 1+2, 2+1 ways." }
    ],
    hints: [
      "To reach step `n`, you must either come from step `n - 1` or step `n - 2`.",
      "The number of ways to reach step `n` is `ways(n - 1) + ways(n - 2)`.",
      "This is equivalent to finding the n-th Fibonacci number. Optimize space from O(N) to O(1)."
    ],
    editorial: {
      java: `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int first = 1, second = 2;
        for (int i = 3; i <= n; i++) {
            int third = first + second;
            first = second;
            second = third;
        }
        return second;
    }
}`,
      javascript: `function climbStairs(n) {
    if (n <= 2) return n;
    let first = 1, second = 2;
    for (let i = 3; i <= n; i++) {
        const third = first + second;
        first = second;
        second = third;
    }
    return second;
}`,
      explanation: "The recurrence is dp[i] = dp[i-1] + dp[i-2]. We optimize space by only storing the two preceding values, running in O(N) time and O(1) space."
    }
  },
  {
    title: "Coin Change",
    slug: "coin-change",
    difficulty: "medium",
    topic: "dp",
    pattern: "Dynamic Programming / Knapsack",
    description: "You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return `-1`.",
    examples: [
      { input: "coins = [1,2,5], amount = 11", output: "3", explanation: "11 = 5 + 5 + 1" }
    ],
    hints: [
      "Let `dp[i]` be the minimum coins needed to make up amount `i`.",
      "For each coin, the recurrence is `dp[i] = min(dp[i], dp[i - coin] + 1)`.",
      "Initialize the DP array with `amount + 1` (representing infinity)."
    ],
    editorial: {
      java: `import java.util.Arrays;

class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int i = 1; i <= amount; i++) {
            for (int coin : coins) {
                if (i - coin >= 0) {
                    dp[i] = Math.min(dp[i], dp[i - coin] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
      javascript: `function coinChange(coins, amount) {
    const dp = new Array(amount + 1).fill(amount + 1);
    dp[0] = 0;
    for (let i = 1; i <= amount; i++) {
        for (const coin of coins) {
            if (i - coin >= 0) {
                dp[i] = Math.min(dp[i], dp[i - coin] + 1);
            }
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      explanation: "Using bottom-up DP, we solve for all sub-amounts up to `amount`. For each value, we scan available coins to find the transition that yields the minimum count."
    }
  },
  {
    title: "Longest Increasing Subsequence",
    slug: "longest-increasing-subsequence",
    difficulty: "medium",
    topic: "dp",
    pattern: "Dynamic Programming / Binary Search",
    description: "Given an integer array `nums`, return the length of the longest strictly increasing subsequence.",
    examples: [
      { input: "nums = [10,9,2,5,3,7,101,18]", output: "4", explanation: "The longest increasing subsequence is [2,3,7,101], length 4." }
    ],
    hints: [
      "Let `dp[i]` be the length of the longest increasing subsequence ending at index `i`.",
      "Compare `nums[i]` with all previous elements `nums[j]` where `j < i`. If `nums[i] > nums[j]`, update `dp[i] = max(dp[i], dp[j] + 1)`.",
      "Can we do this in O(N log N) using binary search? Maintain an active list and binary search where to insert each element."
    ],
    editorial: {
      java: `import java.util.Arrays;

class Solution {
    public int lengthOfLIS(int[] nums) {
        if (nums == null || nums.length == 0) return 0;
        int[] dp = new int[nums.length];
        Arrays.fill(dp, 1);
        int max = 1;
        for (int i = 1; i < nums.length; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[i] > nums[j]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            max = Math.max(max, dp[i]);
        }
        return max;
    }
}`,
      javascript: `function lengthOfLIS(nums) {
    if (!nums || nums.length === 0) return 0;
    const dp = new Array(nums.length).fill(1);
    let max = 1;
    for (let i = 1; i < nums.length; i++) {
        for (let j = 0; j < i; j++) {
            if (nums[i] > nums[j]) {
                dp[i] = Math.max(dp[i], dp[j] + 1);
            }
        }
        max = Math.max(max, dp[i]);
    }
    return max;
}`,
      explanation: "Using dynamic programming, we track the length of the longest increasing subsequence ending at each index. We update the local state by scanning all previous subproblems."
    }
  },
  {
    title: "Longest Common Subsequence",
    slug: "longest-common-subsequence",
    difficulty: "medium",
    topic: "dp",
    pattern: "Dynamic Programming",
    description: "Given two strings `text1` and `text2`, return the length of their longest common subsequence. If there is no common subsequence, return `0`.",
    examples: [
      { input: "text1 = 'abcde', text2 = 'ace'", output: "3" }
    ],
    hints: [
      "Let `dp[i][j]` be the length of the longest common subsequence of `text1[0...i-1]` and `text2[0...j-1]`.",
      "If `text1[i-1] == text2[j-1]`, then `dp[i][j] = dp[i-1][j-1] + 1`.",
      "If they do not match, take the maximum of skipping a character from either string: `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`."
    ],
    editorial: {
      java: `class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (text1.charAt(i - 1) == text2.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[m][n];
    }
}`,
      javascript: `function longestCommonSubsequence(text1, text2) {
    const m = text1.length, n = text2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (text1[i - 1] === text2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
      explanation: "A grid-based DP table tracks matches between character prefixes. Matching characters add 1 to the diagonal, while mismatches inherit the maximum from adjacent subproblems."
    }
  },
  {
    title: "Word Break",
    slug: "word-break",
    difficulty: "medium",
    topic: "dp",
    pattern: "Dynamic Programming",
    description: "Given a string `s` and a dictionary of strings `wordDict`, return `true` if `s` can be segmented into a space-separated sequence of one or more dictionary words.",
    examples: [
      { input: "s = 'leetcode', wordDict = ['leet','code']", output: "true" }
    ],
    hints: [
      "Let `dp[i]` be true if the prefix `s[0...i-1]` can be segmented into words.",
      "To check if `dp[i]` is true, find some `j < i` where `dp[j]` is true and the substring `s[j...i-1]` is in `wordDict`.",
      "Initialize `dp[0] = true`."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> set = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && set.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[s.length()];
    }
}`,
      javascript: `function wordBreak(s, wordDict) {
    const set = new Set(wordDict);
    const dp = new Array(s.length + 1).fill(false);
    dp[0] = true;
    for (let i = 1; i <= s.length; i++) {
        for (let j = 0; j < i; j++) {
            if (dp[j] && set.has(s.substring(j, i))) {
                dp[i] = true;
                break;
            }
        }
    }
    return dp[s.length];
}`,
      explanation: "Using dynamic programming, we track split points. `dp[i]` is true if there exists a index `j` where the prefix `s[0...j]` is valid and the remainder `s[j...i]` is a word in our dictionary."
    }
  },
  {
    title: "Combination Sum",
    slug: "combination-sum",
    difficulty: "medium",
    topic: "dp",
    pattern: "Backtracking",
    description: "Given an array of distinct integers `candidates` and a target integer `target`, return a list of all unique combinations of candidates where the chosen numbers sum to target. You may return the combinations in any order. The same number may be chosen an unlimited number of times.",
    examples: [
      { input: "candidates = [2,3,6,7], target = 7", output: "[[2,2,3],[7]]" }
    ],
    hints: [
      "Use backtracking recursion to build combinations.",
      "At each step, we can either choose to include candidates[i] (and keep the same index because elements can be reused) or skip it and move to the next index.",
      "Base cases: target == 0 (valid path), or target < 0 / index out of bounds (backtrack)."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(res, new ArrayList<>(), candidates, target, 0);
        return res;
    }
    private void backtrack(List<List<Integer>> res, List<Integer> temp, int[] candidates, int target, int start) {
        if (target == 0) {
            res.add(new ArrayList<>(temp));
            return;
        }
        for (int i = start; i < candidates.length; i++) {
            if (target - candidates[i] >= 0) {
                temp.add(candidates[i]);
                backtrack(res, temp, candidates, target - candidates[i], i);
                temp.remove(temp.size() - 1);
            }
        }
    }
}`,
      javascript: `function combinationSum(candidates, target) {
    const res = [];
    function backtrack(curr, start, remaining) {
        if (remaining === 0) {
            res.push([...curr]);
            return;
        }
        for (let i = start; i < candidates.length; i++) {
            if (remaining - candidates[i] >= 0) {
                curr.push(candidates[i]);
                backtrack(curr, i, remaining - candidates[i]);
                curr.pop();
            }
        }
    }
    backtrack([], 0, target);
    return res;
}`,
      explanation: "The state space is searched recursively. Since numbers can be repeated, we reuse candidate index `i` on selection. Sorting/checking prevents duplicates."
    }
  },
  {
    title: "House Robber",
    slug: "house-robber",
    difficulty: "medium",
    topic: "dp",
    pattern: "Dynamic Programming",
    description: "You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected and it will automatically contact the police if two adjacent houses were broken into on the same night. Return the max money you can rob tonight.",
    examples: [
      { input: "nums = [1,2,3,1]", output: "4", explanation: "Rob house 1 (money = 1) and rob house 3 (money = 3). Total = 4." }
    ],
    hints: [
      "Let `dp[i]` be the maximum money we can rob from the first `i` houses.",
      "At house `i`, we can either rob it (adding its value to `dp[i-2]`) or skip it (taking `dp[i-1]`).",
      "Recurrence: `dp[i] = max(dp[i-1], dp[i-2] + nums[i])`. Optimize space to O(1)."
    ],
    editorial: {
      java: `class Solution {
    public int rob(int[] nums) {
        if (nums == null || nums.length == 0) return 0;
        if (nums.length == 1) return nums[0];
        int prev2 = 0;
        int prev1 = 0;
        for (int num : nums) {
            int temp = prev1;
            prev1 = Math.max(prev1, prev2 + num);
            prev2 = temp;
        }
        return prev1;
    }
}`,
      javascript: `function rob(nums) {
    let prev2 = 0, prev1 = 0;
    for (const num of nums) {
        const temp = prev1;
        prev1 = Math.max(prev1, prev2 + num);
        prev2 = temp;
    }
    return prev1;
}`,
      explanation: "For each house, the choice is binary: rob or skip. Using bottom-up DP, we track only the two preceding solutions to achieve O(N) time and O(1) space."
    }
  },
  {
    title: "House Robber II",
    slug: "house-robber-ii",
    difficulty: "medium",
    topic: "dp",
    pattern: "Dynamic Programming",
    description: "You are a professional robber planning to rob houses along a street. This time, all houses are arranged in a circle. That means the first house is the neighbor of the last one. Return the maximum amount of money you can rob.",
    examples: [
      { input: "nums = [2,3,2]", output: "3", explanation: "You cannot rob house 1 and house 3 because they are adjacent in a circle." }
    ],
    hints: [
      "This is circular. We cannot rob both the first and last house.",
      "Therefore, the problem reduces to two subproblems: House Robber on `nums[0...n-2]` or House Robber on `nums[1...n-1]`.",
      "Take the maximum of these two results."
    ],
    editorial: {
      java: `class Solution {
    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];
        return Math.max(robRange(nums, 0, nums.length - 2), robRange(nums, 1, nums.length - 1));
    }
    private int robRange(int[] nums, int start, int end) {
        int prev2 = 0, prev1 = 0;
        for (int i = start; i <= end; i++) {
            int temp = prev1;
            prev1 = Math.max(prev1, prev2 + nums[i]);
            prev2 = temp;
        }
        return prev1;
    }
}`,
      javascript: `function rob(nums) {
        if (nums.length === 1) return nums[0];
        function robRange(start, end) {
            let prev2 = 0, prev1 = 0;
            for (let i = start; i <= end; i++) {
                const temp = prev1;
                prev1 = Math.max(prev1, prev2 + nums[i]);
                prev2 = temp;
            }
            return prev1;
        }
        return Math.max(robRange(0, nums.length - 2), robRange(1, nums.length - 1));
}`,
      explanation: "By running the linear House Robber algorithm twice (once ignoring the first house, once ignoring the last), we solve the circular dependency constraint."
    }
  },

  // SORTING (4)
  {
    title: "Merge Intervals",
    slug: "merge-intervals",
    difficulty: "medium",
    topic: "sorting",
    pattern: "Sorting / Interval Sweep",
    description: "Given an array of `intervals` where `intervals[i] = [start, end]`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the input intervals.",
    examples: [
      { input: "intervals = [[1,3],[2,6],[8,10],[15,18]]", output: "[[1,6],[8,10],[15,18]]" }
    ],
    hints: [
      "Sort the intervals by their start times first.",
      "Iterate through the sorted intervals. If the current interval overlaps with the previous one (i.e. current_start <= previous_end), merge them by updating the previous end to `max(previous_end, current_end)`.",
      "If it does not overlap, append it as a new interval."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public int[][] merge(int[][] intervals) {
        if (intervals.length <= 1) return intervals;
        Arrays.sort(intervals, (a, b) => Integer.compare(a[0], b[0]));
        List<int[]> res = new ArrayList<>();
        int[] curr = intervals[0];
        res.add(curr);
        for (int[] interval : intervals) {
            if (interval[0] <= curr[1]) {
                curr[1] = Math.max(curr[1], interval[1]);
            } else {
                curr = interval;
                res.add(curr);
            }
        }
        return res.toArray(new int[res.size()][]);
    }
}`,
      javascript: `function merge(intervals) {
    if (intervals.length <= 1) return intervals;
    intervals.sort((a, b) => a[0] - b[0]);
    const res = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
        const curr = res[res.length - 1];
        const next = intervals[i];
        if (next[0] <= curr[1]) {
            curr[1] = Math.max(curr[1], next[1]);
        } else {
            res.push(next);
        }
    }
    return res;
}`,
      explanation: "Sorting the intervals by start value aligns overlaps. We scan the elements, merging overlapping ranges inline or starting a new interval when a gap occurs."
    }
  },
  {
    title: "Insert Interval",
    slug: "insert-interval",
    difficulty: "medium",
    topic: "sorting",
    pattern: "Sorting / Interval Sweep",
    description: "You are given an array of non-overlapping intervals `intervals` sorted in ascending order of start time. Insert `newInterval` into `intervals` such that the list remains sorted and non-overlapping.",
    examples: [
      { input: "intervals = [[1,3],[6,9]], newInterval = [2,5]", output: "[[1,5],[6,9]]" }
    ],
    hints: [
      "Any intervals that end before `newInterval` starts can be added directly to the output.",
      "For intervals that overlap with `newInterval`, merge them by updating `newInterval`'s start and end.",
      "Add the merged `newInterval`, then add all remaining intervals."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> res = new ArrayList<>();
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < newInterval[0]) {
            res.add(intervals[i]);
            i++;
        }
        while (i < n && intervals[i][0] <= newInterval[1]) {
            newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
            newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
            i++;
        }
        res.add(newInterval);
        while (i < n) {
            res.add(intervals[i]);
            i++;
        }
        return res.toArray(new int[res.size()][]);
    }
}`,
      javascript: `function insert(intervals, newInterval) {
    const res = [];
    let i = 0, n = intervals.length;
    while (i < n && intervals[i][1] < newInterval[0]) {
        res.push(intervals[i]);
        i++;
    }
    while (i < n && intervals[i][0] <= newInterval[1]) {
        newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
        newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
        i++;
    }
    res.push(newInterval);
    while (i < n) {
        res.push(intervals[i]);
        i++;
    }
    return res;
}`,
      explanation: "Since intervals are already sorted, we add non-overlapping left intervals, merge overlapping intervals with newInterval, insert newInterval, and copy the remaining right intervals in O(N)."
    }
  },
  {
    title: "Non-overlapping Intervals",
    slug: "non-overlapping-intervals",
    difficulty: "medium",
    topic: "sorting",
    pattern: "Sorting / Greedy",
    description: "Given an array of intervals `intervals`, return the minimum number of intervals you need to remove to make the rest of the intervals non-overlapping.",
    examples: [
      { input: "intervals = [[1,2],[2,3],[3,4],[1,3]]", output: "1", explanation: "[1,3] can be removed and the rest of intervals are non-overlapping." }
    ],
    hints: [
      "This is equivalent to finding the maximum number of mutually non-overlapping intervals.",
      "Sort the intervals by their end times (Greedy approach).",
      "Iterate through them. If the next interval starts after or at the end of the previous one, keep it. Otherwise, delete it."
    ],
    editorial: {
      java: `import java.util.Arrays;

class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        if (intervals.length == 0) return 0;
        Arrays.sort(intervals, (a, b) => Integer.compare(a[1], b[1]));
        int count = 0;
        int end = intervals[0][1];
        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] < end) {
                count++;
            } else {
                end = intervals[i][1];
            }
        }
        return count;
    }
}`,
      javascript: `function eraseOverlapIntervals(intervals) {
    if (intervals.length === 0) return 0;
    intervals.sort((a, b) => a[1] - b[1]);
    let count = 0;
    let end = intervals[0][1];
    for (let i = 1; i < intervals.length; i++) {
        if (intervals[i][0] < end) {
            count++;
        } else {
            end = intervals[i][1];
        }
    }
    return count;
}`,
      explanation: "By sorting by end time, we greedily keep intervals that end earliest, leaving maximum room for subsequent intervals, minimizing deletions."
    }
  },
  {
    title: "Meeting Rooms II",
    slug: "meeting-rooms-ii",
    difficulty: "medium",
    topic: "sorting",
    pattern: "Sorting / Chronological Pointer",
    description: "Given an array of meeting time intervals consisting of start and end times `[[s1,e1],[s2,e2],...]`, find the minimum number of conference rooms required.",
    examples: [
      { input: "intervals = [[0,30],[5,10],[15,20]]", output: "2" }
    ],
    hints: [
      "Can we separate the start times and end times?",
      "Sort start times and end times independently.",
      "Use two pointers. Iterate through meetings chronologically. If a meeting starts before the earliest ending one finishes, we need a room. Otherwise, we can reuse a room."
    ],
    editorial: {
      java: `import java.util.Arrays;

class Solution {
    public int minMeetingRooms(int[][] intervals) {
        int n = intervals.length;
        int[] starts = new int[n];
        int[] ends = new int[n];
        for (int i = 0; i < n; i++) {
            starts[i] = intervals[i][0];
            ends[i] = intervals[i][1];
        }
        Arrays.sort(starts);
        Arrays.sort(ends);
        int rooms = 0, endPtr = 0;
        for (int i = 0; i < n; i++) {
            if (starts[i] < ends[endPtr]) {
                rooms++;
            } else {
                endPtr++;
            }
        }
        return rooms;
    }
}`,
      javascript: `function minMeetingRooms(intervals) {
    const n = intervals.length;
    const starts = intervals.map(i => i[0]).sort((a, b) => a - b);
    const ends = intervals.map(i => i[1]).sort((a, b) => a - b);
    let rooms = 0, endPtr = 0;
    for (let i = 0; i < n; i++) {
        if (starts[i] < ends[endPtr]) {
            rooms++;
        } else {
            endPtr++;
        }
    }
    return rooms;
}`,
      explanation: "We sort start times and end times separately. As we sweep chronologically, we increment the room count if a start event happens before an end event, else we move our end pointer representing a room release."
    }
  },

  // BACKTRACKING (2)
  {
    title: "N-Queens",
    slug: "n-queens",
    difficulty: "hard",
    topic: "backtracking",
    pattern: "Backtracking",
    description: "The n-queens puzzle is the problem of placing `n` queens on an `n x n` chessboard such that no two queens attack each other.\n\nGiven an integer `n`, return all distinct solutions to the n-queens puzzle.",
    examples: [
      { input: "n = 4", output: "[[...]] (2 valid configurations)" }
    ],
    hints: [
      "Place one queen per row, and use backtracking to explore choices.",
      "To check if a position is valid, track occupied columns, positive diagonals (row + col), and negative diagonals (row - col).",
      "When a configuration is complete (row == n), format it and add it to the result."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> res = new ArrayList<>();
        char[][] board = new char[n][n];
        for (int i = 0; i < n; i++) Arrays.fill(board[i], '.');
        backtrack(res, board, 0, n, new HashSet<>(), new HashSet<>(), new HashSet<>());
        return res;
    }
    private void backtrack(List<List<String>> res, char[][] board, int row, int n,
                           Set<Integer> cols, Set<Integer> posDiag, Set<Integer> negDiag) {
        if (row == n) {
            List<String> list = new ArrayList<>();
            for (int i = 0; i < n; i++) list.add(new String(board[i]));
            res.add(list);
            return;
        }
        for (int col = 0; col < n; col++) {
            if (cols.contains(col) || posDiag.contains(row + col) || negDiag.contains(row - col)) continue;
            board[row][col] = 'Q';
            cols.add(col);
            posDiag.add(row + col);
            negDiag.add(row - col);
            backtrack(res, board, row + 1, n, cols, posDiag, negDiag);
            board[row][col] = '.';
            cols.remove(col);
            posDiag.remove(row + col);
            negDiag.remove(row - col);
        }
    }
}`,
      javascript: `function solveNQueens(n) {
    const res = [];
    const board = Array.from({ length: n }, () => new Array(n).fill('.'));
    const cols = new Set(), posDiag = new Set(), negDiag = new Set();
    function backtrack(r) {
        if (r === n) {
            res.push(board.map(row => row.join('')));
            return;
        }
        for (let c = 0; c < n; c++) {
            if (cols.has(c) || posDiag.has(r + c) || negDiag.has(r - c)) continue;
            board[r][c] = 'Q';
            cols.add(c); posDiag.add(r + c); negDiag.add(r - c);
            backtrack(r + 1);
            board[r][c] = '.';
            cols.delete(c); posDiag.delete(r + c); negDiag.delete(r - c);
        }
    }
    backtrack(0);
    return res;
}`,
      explanation: "We search configurations row-by-row. By tracking diagonals (r+c and r-c) and columns in hash sets, we check safety in O(1) before recursively placing queens."
    }
  },
  {
    title: "Generate Parentheses",
    slug: "generate-parentheses",
    difficulty: "medium",
    topic: "backtracking",
    pattern: "Backtracking / Combinatorics",
    description: "Given `n` pairs of parentheses, write a function to generate all combinations of well-formed parentheses.",
    examples: [
      { input: "n = 3", output: "['((()))','(()())','(())()','()(())','()()()']" }
    ],
    hints: [
      "Use backtracking recursion. Keep track of the number of open and closed parentheses used.",
      "We can always add an open parenthesis if `open < n`.",
      "We can add a closed parenthesis if `close < open`."
    ],
    editorial: {
      java: `import java.util.*;

class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        backtrack(res, new StringBuilder(), 0, 0, n);
        return res;
    }
    private void backtrack(List<String> res, StringBuilder sb, int open, int close, int max) {
        if (sb.length() == max * 2) {
            res.add(sb.toString());
            return;
        }
        if (open < max) {
            sb.append("(");
            backtrack(res, sb, open + 1, close, max);
            sb.setLength(sb.length() - 1);
        }
        if (close < open) {
            sb.append(")");
            backtrack(res, sb, open, close + 1, max);
            sb.setLength(sb.length() - 1);
        }
    }
}`,
      javascript: `function generateParenthesis(n) {
    const res = [];
    function backtrack(curr, open, close) {
        if (curr.length === n * 2) {
            res.push(curr);
            return;
        }
        if (open < n) {
            backtrack(curr + '(', open + 1, close);
        }
        if (close < open) {
            backtrack(curr + ')', open, close + 1);
        }
    }
    backtrack("", 0, 0);
    return res;
}`,
      explanation: "By maintaining valid parenthesis balance (close < open), the recursive backtracking tree guarantees only well-formed combinations are built."
    }
  }
];

async function seed() {
  console.log(`Starting to seed ${problems.length} DSA problems into firestore...`);
  const batch = db.batch();
  const collRef = db.collection('dsa_problems');

  for (const problem of problems) {
    const docRef = collRef.doc(problem.slug);
    batch.set(docRef, problem, { merge: true });
  }

  await batch.commit();
  console.log("Seeding completed successfully!");
}

seed().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
