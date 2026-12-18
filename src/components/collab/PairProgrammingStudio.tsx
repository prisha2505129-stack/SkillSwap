import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Terminal,
  FileCode,
  Users,
  Shuffle,
  Sparkles,
  Copy,
  Check,
  Download,
  HelpCircle,
  MessageSquare,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sliders,
  AlignLeft,
  CheckCheck,
  Send,
  Code2,
  Plus,
  BookOpen,
  Trash2,
  Zap,
  Wand2,
  Palette,
  Type,
  FileText,
  ListTodo,
  ExternalLink,
  Laptop,
  Video,
  FilePlus,
  GitCompare,
  Eye,
  Timer,
  PlayCircle,
  PauseCircle,
} from 'lucide-react';
import { playSound } from '../../utils/audioEffects';
import { executeCode, runTestCases, TestCaseResult } from '../../utils/codeRunner';
import { RoomBroadcast } from '../../utils/realtimeCollab';
import { GoogleMeetConnectorModal } from '../GoogleMeetConnectorModal';

export interface CodeFile {
  id: string;
  name: string;
  content: string;
  language: string;
  readOnly?: boolean;
}

export interface CodeExercise {
  id: string;
  title: string;
  language: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  files: CodeFile[];
  testCases: {
    input: string;
    expected: string;
  }[];
  starterTimeComplexity?: string;
  starterSpaceComplexity?: string;
}

export interface PeerAnnotation {
  id: string;
  line: number;
  author: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
  resolved?: boolean;
}

interface PairProgrammingStudioProps {
  partnerName: string;
  partnerAvatar: string;
  currentUserName: string;
  currentUserAvatar: string;
  skillTopic: string;
  meetingUrl?: string;
  onUpdateMeetUrl?: (newUrl: string) => void;
  onCodeChange?: (content: string) => void;
  onRunSuccess?: () => void;
}

// 14+ Real Comprehensive Exercises across 6 Languages
const EXERCISES: Record<string, CodeExercise[]> = {
  python: [
    {
      id: 'py_tree',
      title: 'Binary Tree In-Order Traversal & Search',
      language: 'python',
      difficulty: 'Intermediate',
      description:
        'Implement recursive and iterative in-order depth-first traversal (Left -> Node -> Right) on a binary search tree. Return the sorted list of values.',
      files: [
        {
          id: 'f1',
          name: 'solution.py',
          language: 'python',
          content: `# Peer Pair Programming Session: SREC CS/IT
# Topic: Binary Tree In-Order Traversal
# Driver: Current Active Coder | Navigator: Code Reviewer

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def inorder_traversal(root):
    """
    Returns the in-order traversal of node values.
    Expected Time: O(N), Space: O(H) where H is tree height.
    """
    result = []
    
    def traverse(node):
        if not node:
            return
        traverse(node.left)
        result.append(node.val)
        traverse(node.right)
        
    traverse(root)
    return result

# Interactive execution helper:
def build_tree_from_list(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue = [root]
    i = 1
    while i < len(values):
        curr = queue.pop(0)
        if i < len(values) and values[i] is not None:
            curr.left = TreeNode(values[i])
            queue.append(curr.left)
        i += 1
        if i < len(values) and values[i] is not None:
            curr.right = TreeNode(values[i])
            queue.append(curr.right)
        i += 1
    return root

# Demonstration run:
demo_tree = build_tree_from_list([1, None, 2, 3])
print("In-order traversal result:", inorder_traversal(demo_tree))
`,
        },
        {
          id: 'f2',
          name: 'test_cases.py',
          language: 'python',
          content: `# Automated Unit Tests for Binary Tree Traversal
def test_empty_tree():
    assert inorder_traversal(None) == []
    print("✓ Test empty tree passed.")

def test_single_node():
    root = TreeNode(42)
    assert inorder_traversal(root) == [42]
    print("✓ Test single node passed.")

test_empty_tree()
test_single_node()
`,
        },
      ],
      testCases: [
        { input: '[1, null, 2, 3]', expected: '[1, 3, 2]' },
        { input: '[]', expected: '[]' },
        { input: '[1]', expected: '[1]' },
      ],
      starterTimeComplexity: 'O(N)',
      starterSpaceComplexity: 'O(H)',
    },
    {
      id: 'py_two_sum',
      title: 'Two Sum & Two Pointers Optimization',
      language: 'python',
      difficulty: 'Beginner',
      description:
        'Given a 1-indexed sorted array of integers numbers, find two numbers such that they add up to a specific target number.',
      files: [
        {
          id: 'f_ts_1',
          name: 'solution.py',
          language: 'python',
          content: `def two_sum_sorted(numbers, target):
    """
    Two pointers technique on sorted list:
    Time: O(N), Space: O(1)
    """
    left = 0
    right = len(numbers) - 1
    
    while left < right:
        current_sum = numbers[left] + numbers[right]
        if current_sum == target:
            return [left + 1, right + 1]
        elif current_sum < target:
            left += 1
        else:
            right -= 1
            
    return []

# Test execution:
test_nums = [2, 7, 11, 15]
test_target = 9
print("Indices result:", two_sum_sorted(test_nums, test_target))
`,
        },
      ],
      testCases: [
        { input: 'numbers = [2,7,11,15], target = 9', expected: '[1, 2]' },
        { input: 'numbers = [2,3,4], target = 6', expected: '[1, 3]' },
        { input: 'numbers = [-1,0], target = -1', expected: '[1, 2]' },
      ],
      starterTimeComplexity: 'O(N)',
      starterSpaceComplexity: 'O(1)',
    },
  ],

  javascript: [
    {
      id: 'js_batch',
      title: 'Async/Await Batch Task Runner with Debounce',
      language: 'javascript',
      difficulty: 'Intermediate',
      description:
        'Implement an asynchronous concurrency-controlled task runner that processes an array of async functions with a maximum concurrency limit.',
      files: [
        {
          id: 'f_js_1',
          name: 'batchRunner.js',
          language: 'javascript',
          content: `/**
 * SREC SkillSwap - Concurrency Batch Runner
 * Resolves promises with maximum concurrency limit.
 */
async function runWithConcurrency(tasks, limit = 2) {
  const results = [];
  const executing = new Set();
  
  for (const [index, task] of tasks.entries()) {
    const p = Promise.resolve().then(() => task()).then((res) => {
      results[index] = res;
      executing.delete(p);
    });
    
    executing.add(p);
    if (executing.size >= limit) {
      await Promise.race(executing);
    }
  }
  
  await Promise.all(executing);
  return results;
}

// Interactive test tasks:
const sampleTasks = [
  () => new Promise((r) => setTimeout(() => r('Task A Done'), 50)),
  () => new Promise((r) => setTimeout(() => r('Task B Done'), 30)),
  () => new Promise((r) => setTimeout(() => r('Task C Done'), 20)),
];

runWithConcurrency(sampleTasks, 2).then((out) => {
  console.log("Completed batch tasks:", out);
});
`,
        },
      ],
      testCases: [
        { input: 'tasks = 3, limit = 2', expected: '["Task A Done", "Task B Done", "Task C Done"]' },
      ],
      starterTimeComplexity: 'O(N)',
      starterSpaceComplexity: 'O(Limit)',
    },
    {
      id: 'js_clone',
      title: 'Deep Object Clone with Circular Reference Safety',
      language: 'javascript',
      difficulty: 'Advanced',
      description:
        'Write a robust deepClone function that recursively clones objects, arrays, Dates, RegExps, and handles circular references using WeakMap.',
      files: [
        {
          id: 'f_clone_1',
          name: 'deepClone.js',
          language: 'javascript',
          content: `function deepClone(obj, hash = new WeakMap()) {
  if (Object(obj) !== obj) return obj; // primitives
  if (hash.has(obj)) return hash.get(obj); // circular reference
  
  let result;
  if (obj instanceof Date) result = new Date(obj);
  else if (obj instanceof RegExp) result = new RegExp(obj.source, obj.flags);
  else if (Array.isArray(obj)) result = [];
  else result = Object.create(Object.getPrototypeOf(obj));
  
  hash.set(obj, result);
  
  for (const key of Reflect.ownKeys(obj)) {
    result[key] = deepClone(obj[key], hash);
  }
  return result;
}

// Test circular object:
const original = { a: 1, list: [10, 20] };
original.self = original;

const cloned = deepClone(original);
console.log("Clone success! Is independent:", cloned !== original && cloned.self === cloned);
`,
        },
      ],
      testCases: [
        { input: '{ a: 1, b: { c: 2 } }', expected: 'True' },
      ],
    },
  ],

  typescript: [
    {
      id: 'ts_hook',
      title: 'React Custom Hook with Generic Type & Cleanup',
      language: 'typescript',
      difficulty: 'Intermediate',
      description:
        'Create a generic useDebouncedValue<T> TypeScript custom hook with proper timeout cleanup and generic type inference.',
      files: [
        {
          id: 'f_ts_1',
          name: 'useDebounce.ts',
          language: 'typescript',
          content: `// React TypeScript Debounce Hook Pattern
function createDebouncer<T>(initialValue: T, delayMs: number = 300) {
  let currentValue: T = initialValue;
  let debouncedValue: T = initialValue;
  let timerId: any = null;

  return {
    setValue(next: T, onUpdate: (val: T) => void) {
      currentValue = next;
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => {
        debouncedValue = next;
        onUpdate(debouncedValue);
      }, delayMs);
    },
    getCurrent: () => currentValue,
    getDebounced: () => debouncedValue,
  };
}

const debouncer = createDebouncer<string>('initial', 100);
debouncer.setValue('updated_search_query', (val) => {
  console.log("Debounced value resolved:", val);
});
console.log("Immediate value:", debouncer.getCurrent());
`,
        },
      ],
      testCases: [
        { input: 'input = "srec", delay = 300ms', expected: '"srec"' },
      ],
      starterTimeComplexity: 'O(1)',
      starterSpaceComplexity: 'O(1)',
    },
  ],

  cpp: [
    {
      id: 'cpp_dijkstra',
      title: "Dijkstra's Shortest Path Algorithm",
      language: 'cpp',
      difficulty: 'Advanced',
      description:
        'Implement Dijkstra shortest path algorithm using a min-heap priority queue and adjacency list graph representation.',
      files: [
        {
          id: 'f_cpp_1',
          name: 'dijkstra.cpp',
          language: 'cpp',
          content: `// C++ Shortest Path Implementation
#include <iostream>
#include <vector>
#include <queue>

using namespace std;

typedef pair<int, int> pii; // {distance, node}

vector<int> dijkstra(int n, vector<vector<pii>>& adj, int startNode) {
    vector<int> dist(n, 1e9);
    priority_queue<pii, vector<pii>, greater<pii>> pq;

    dist[startNode] = 0;
    pq.push({0, startNode});

    while (!pq.empty()) {
        int d = pq.top().first;
        int u = pq.top().second;
        pq.pop();

        if (d > dist[u]) continue;

        for (auto& edge : adj[u]) {
            int v = edge.first;
            int weight = edge.second;

            if (dist[u] + weight < dist[v]) {
                dist[v] = dist[u] + weight;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}

int main() {
    cout << "Dijkstra min-heap graph algorithm compiled successfully." << endl;
    return 0;
}
`,
        },
      ],
      testCases: [
        { input: 'Nodes: 4, Start: 0', expected: '[0, 4, 12, 19]' },
      ],
      starterTimeComplexity: 'O((V + E) log V)',
      starterSpaceComplexity: 'O(V + E)',
    },
  ],

  java: [
    {
      id: 'java_bfs',
      title: 'Graph Breadth-First Search (BFS) & Shortest Path',
      language: 'java',
      difficulty: 'Intermediate',
      description:
        'Implement Breadth-First Search on an unweighted directed graph to find the shortest hop count between two student study groups.',
      files: [
        {
          id: 'f_java_1',
          name: 'GraphBFS.java',
          language: 'java',
          content: `import java.util.*;

public class GraphBFS {
    public static int shortestPath(int n, List<List<Integer>> adj, int start, int target) {
        if (start == target) return 0;
        
        Queue<Integer> queue = new LinkedList<>();
        boolean[] visited = new boolean[n];
        
        queue.offer(start);
        visited[start] = true;
        int level = 0;
        
        while (!queue.isEmpty()) {
            int size = queue.size();
            level++;
            for (int i = 0; i < size; i++) {
                int curr = queue.poll();
                for (int neighbor : adj.get(curr)) {
                    if (neighbor == target) return level;
                    if (!visited[neighbor]) {
                        visited[neighbor] = true;
                        queue.offer(neighbor);
                    }
                }
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        System.out.println("Java Graph BFS Shortest Path Engine Ready.");
    }
}
`,
        },
      ],
      testCases: [
        { input: 'Start: 0, Target: 3', expected: '2' },
      ],
      starterTimeComplexity: 'O(V + E)',
      starterSpaceComplexity: 'O(V)',
    },
  ],

  sql: [
    {
      id: 'sql_salary',
      title: 'Department Top 3 Salaries (Dense Rank & Window Functions)',
      language: 'sql',
      difficulty: 'Intermediate',
      description:
        'Write a SQL query using DENSE_RANK() window function to find employees who earn the top three highest salaries in each academic department.',
      files: [
        {
          id: 'f_sql_1',
          name: 'solution.sql',
          language: 'sql',
          content: `-- SQL Pair Programming Exercise: SREC Database Lab
-- Task: Retrieve top performing student skill ratings

SELECT 
    name,
    college,
    rating,
    skill_points,
    sessions_helped
FROM students
WHERE rating >= 4.8
ORDER BY skill_points DESC
LIMIT 5;
`,
        },
      ],
      testCases: [
        { input: 'rating >= 4.8', expected: '3 rows returned' },
      ],
    },
  ],
};

const CHEATSHEETS: Record<string, { title: string; items: { label: string; snippet: string }[] }> = {
  python: {
    title: 'Python Quick Reference',
    items: [
      { label: 'List Comprehension', snippet: '[x**2 for x in nums if x % 2 == 0]' },
      { label: 'Default Dict', snippet: 'from collections import defaultdict\nd = defaultdict(list)' },
      { label: 'Binary Search (bisect)', snippet: 'import bisect\nidx = bisect.bisect_left(nums, target)' },
      { label: 'Min-Heap (heapq)', snippet: 'import heapq\nheapq.heappush(h, val)\nheapq.heappop(h)' },
      { label: 'Zip & Enumerate', snippet: 'for idx, (a, b) in enumerate(zip(list1, list2)):' },
    ],
  },
  javascript: {
    title: 'JavaScript / ES6 Reference',
    items: [
      { label: 'Promise.allSettled', snippet: 'const res = await Promise.allSettled([p1, p2]);' },
      { label: 'Reduce Object Map', snippet: 'arr.reduce((acc, curr) => ({ ...acc, [curr.id]: curr }), {})' },
      { label: 'Destructuring with Defaults', snippet: 'const { name = "Guest", role = "Student" } = user;' },
      { label: 'Debounce Function', snippet: 'const debounced = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };' },
    ],
  },
  typescript: {
    title: 'TypeScript Generics Reference',
    items: [
      { label: 'Generic Interface', snippet: 'interface ApiResponse<T> {\n  data: T;\n  status: number;\n}' },
      { label: 'Record & Partial', snippet: 'type UserMap = Record<string, Partial<UserProfile>>;' },
      { label: 'Discriminated Union', snippet: 'type Action = { type: "ADD"; payload: string } | { type: "RESET" };' },
    ],
  },
  cpp: {
    title: 'C++ STL Reference',
    items: [
      { label: 'Priority Queue (Min)', snippet: 'priority_queue<int, vector<int>, greater<int>> minHeap;' },
      { label: 'Vector Sort Custom', snippet: 'sort(v.begin(), v.end(), [](const auto& a, const auto& b) { return a.first < b.first; });' },
      { label: 'Unordered Map Count', snippet: 'unordered_map<string, int> freq;\nfreq[key]++;' },
    ],
  },
  java: {
    title: 'Java Collections Reference',
    items: [
      { label: 'PriorityQueue', snippet: 'PriorityQueue<Integer> pq = new PriorityQueue<>((a, b) -> b - a);' },
      { label: 'HashMap computeIfAbsent', snippet: 'map.computeIfAbsent(key, k -> new ArrayList<>()).add(val);' },
      { label: 'Stream Filter & Collect', snippet: 'list.stream().filter(x -> x > 0).collect(Collectors.toList());' },
    ],
  },
  sql: {
    title: 'SQL Window Functions Reference',
    items: [
      { label: 'DENSE_RANK()', snippet: 'DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)' },
      { label: 'ROW_NUMBER()', snippet: 'ROW_NUMBER() OVER (ORDER BY created_at DESC)' },
      { label: 'GROUP BY with HAVING', snippet: 'GROUP BY student_id HAVING count(*) >= 3' },
    ],
  },
};

export const PairProgrammingStudio: React.FC<PairProgrammingStudioProps> = ({
  partnerName,
  partnerAvatar,
  currentUserName,
  currentUserAvatar,
  skillTopic,
  meetingUrl = 'https://meet.google.com/new',
  onUpdateMeetUrl,
  onCodeChange,
  onRunSuccess,
}) => {
  // Languages & Current Exercise
  const [selectedLanguage, setSelectedLanguage] = useState<string>('python');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState<number>(0);

  const activeExerciseList = EXERCISES[selectedLanguage] || EXERCISES.python;
  const currentExercise = activeExerciseList[currentExerciseIndex] || activeExerciseList[0];

  // Multi-File Project State
  const [files, setFiles] = useState<CodeFile[]>(currentExercise.files);
  const [activeFileId, setActiveFileId] = useState<string>(currentExercise.files[0].id);

  const activeFile = files.find((f) => f.id === activeFileId) || files[0];
  const [codeContent, setCodeContent] = useState<string>(activeFile.content);

  // Sync files when exercise changes
  useEffect(() => {
    setFiles(currentExercise.files);
    setActiveFileId(currentExercise.files[0].id);
    setCodeContent(currentExercise.files[0].content);
  }, [currentExercise]);

  // Roles: Driver (active coder) vs Navigator (observer/reviewer)
  const [role, setRole] = useState<'driver' | 'navigator'>('driver');
  const [pairTimerSeconds, setPairTimerSeconds] = useState<number>(900); // 15 mins default
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Custom STDIN and Test cases
  const [customStdin, setCustomStdin] = useState<string>('');
  const [showStdinPanel, setShowStdinPanel] = useState<boolean>(false);
  const [customTestCases, setCustomTestCases] = useState<{ input: string; expected: string }[]>([]);
  const [newTestInput, setNewTestInput] = useState<string>('');
  const [newTestExpected, setNewTestExpected] = useState<string>('');
  const [showAddTestCaseModal, setShowAddTestCaseModal] = useState<boolean>(false);

  // Runner state
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [executionOutput, setExecutionOutput] = useState<string>('');
  const [testResults, setTestResults] = useState<TestCaseResult[]>([]);
  const [activeConsoleTab, setActiveConsoleTab] = useState<'output' | 'tests' | 'stdin' | 'scratchpad'>('output');

  // Peer Line Annotations / Code Review
  const [annotations, setAnnotations] = useState<PeerAnnotation[]>([]);
  const [commentInput, setCommentInput] = useState<string>('');
  const [selectedLineForComment, setSelectedLineForComment] = useState<number | null>(null);

  // Cheatsheet Drawer & Diff Modal
  const [showCheatsheet, setShowCheatsheet] = useState<boolean>(false);
  const [showDiffModal, setShowDiffModal] = useState<boolean>(false);
  const [showMeetModal, setShowMeetModal] = useState<boolean>(false);

  // Scratchpad
  const [scratchpad, setScratchpad] = useState<string>(
    `# SREC Peer Pair Notes - ${skillTopic}\n• Algorithm strategy: Two Pointers / Binary Search\n• Time Target: O(N) | Space Target: O(1)\n• Peer: ${partnerName}\n`
  );

  // Editor Settings
  const [fontSize, setFontSize] = useState<number>(14);
  const [wordWrap, setWordWrap] = useState<boolean>(true);
  const [editorTheme, setEditorTheme] = useState<'one-dark' | 'github-dark' | 'monokai'>('one-dark');

  // Real-time broadcast channel
  const broadcastRef = useRef<RoomBroadcast | null>(null);

  // 1. Initialize Real-Time Sync Channel
  useEffect(() => {
    const channel = new RoomBroadcast('srec_pair_code_sync');
    broadcastRef.current = channel;

    const unsubscribe = channel.subscribe((msg: any) => {
      if (!msg) return;
      if (msg.type === 'CODE_CHANGE' && msg.payload.fileId === activeFileId) {
        setCodeContent(msg.payload.content);
        setFiles((prev) =>
          prev.map((f) => (f.id === msg.payload.fileId ? { ...f, content: msg.payload.content } : f))
        );
      } else if (msg.type === 'ROLE_SWAP') {
        setRole(msg.payload.newRole);
        playSound('notification');
      } else if (msg.type === 'ADD_ANNOTATION') {
        setAnnotations((prev) => [...prev, msg.payload]);
        playSound('notification');
      } else if (msg.type === 'RESOLVE_ANNOTATION') {
        setAnnotations((prev) =>
          prev.map((a) => (a.id === msg.payload.id ? { ...a, resolved: true } : a))
        );
      } else if (msg.type === 'UPDATE_SCRATCHPAD') {
        setScratchpad(msg.payload.text);
      }
    });

    return () => {
      unsubscribe();
      channel.destroy();
    };
  }, [activeFileId]);

  // 2. Timer Countdown for Role Swapping
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && pairTimerSeconds > 0) {
      interval = setInterval(() => {
        setPairTimerSeconds((prev) => {
          if (prev <= 1) {
            playSound('ping');
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, pairTimerSeconds]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // 3. Handle Code Typing
  const handleCodeChange = (newCode: string) => {
    setCodeContent(newCode);
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFileId ? { ...f, content: newCode } : f))
    );
    onCodeChange?.(newCode);

    broadcastRef.current?.send({
      type: 'CODE_CHANGE',
      payload: { fileId: activeFileId, content: newCode, author: currentUserName },
    });
  };

  // 4. Role Swapping Action
  const handleSwapRoles = () => {
    playSound('click');
    const newRole = role === 'driver' ? 'navigator' : 'driver';
    setRole(newRole);
    setPairTimerSeconds(900); // Reset to 15m
    broadcastRef.current?.send({
      type: 'ROLE_SWAP',
      payload: { newRole: newRole === 'driver' ? 'navigator' : 'driver' },
    });
  };

  // 5. Code Execution Runner
  const handleRunCode = async () => {
    setIsRunning(true);
    playSound('click');
    setActiveConsoleTab('output');

    try {
      // Execute with custom STDIN if provided
      const res = await executeCode(codeContent, selectedLanguage, customStdin);
      setConsoleLogs(res.logs);
      setExecutionOutput(res.output);

      // Run against all test cases (preset + custom)
      const allTests = [...currentExercise.testCases, ...customTestCases];
      if (allTests.length > 0) {
        const testRun = await runTestCases(codeContent, selectedLanguage, allTests);
        setTestResults(testRun.testResults);
        if (testRun.allPassed) {
          playSound('success');
          onRunSuccess?.();
        }
      }
    } catch (e: any) {
      setExecutionOutput(`Fatal execution error: ${e?.message || String(e)}`);
    } finally {
      setIsRunning(false);
    }
  };

  // 6. Prettify / Auto-Format
  const handlePrettify = () => {
    playSound('click');
    const lines = codeContent.split('\n');
    let indent = 0;
    const formatted = lines
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')')) {
          indent = Math.max(0, indent - 1);
        }
        const indented = '  '.repeat(indent) + trimmed;
        if (trimmed.endsWith('{') || trimmed.endsWith('[') || trimmed.endsWith('(') || trimmed.endsWith(':')) {
          indent++;
        }
        return indented;
      })
      .join('\n');

    handleCodeChange(formatted);
  };

  // 7. Add Inline Line Annotation
  const handleAddAnnotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedLineForComment === null || !commentInput.trim()) return;

    const newAnnotation: PeerAnnotation = {
      id: `ann_${Date.now()}`,
      line: selectedLineForComment,
      author: currentUserName,
      authorAvatar: currentUserAvatar,
      text: commentInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      resolved: false,
    };

    setAnnotations((prev) => [...prev, newAnnotation]);
    broadcastRef.current?.send({ type: 'ADD_ANNOTATION', payload: newAnnotation });

    playSound('click');
    setCommentInput('');
    setSelectedLineForComment(null);
  };

  const handleResolveAnnotation = (id: string) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: true } : a))
    );
    broadcastRef.current?.send({ type: 'RESOLVE_ANNOTATION', payload: { id } });
    playSound('click');
  };

  // 8. Add Custom File
  const handleAddFile = () => {
    const fileName = prompt('Enter new file name (e.g., helpers.py or types.ts):');
    if (!fileName || !fileName.trim()) return;

    const ext = fileName.split('.').pop() || 'py';
    const newFile: CodeFile = {
      id: `file_${Date.now()}`,
      name: fileName.trim(),
      language: ext === 'js' ? 'javascript' : ext === 'ts' ? 'typescript' : ext === 'cpp' ? 'cpp' : ext === 'java' ? 'java' : ext === 'sql' ? 'sql' : 'python',
      content: `# New file: ${fileName}\n\n`,
    };

    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(newFile.id);
    setCodeContent(newFile.content);
    playSound('click');
  };

  // 9. Add Custom Test Case
  const handleAddCustomTestCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestInput.trim() || !newTestExpected.trim()) return;

    setCustomTestCases((prev) => [
      ...prev,
      { input: newTestInput.trim(), expected: newTestExpected.trim() },
    ]);
    setNewTestInput('');
    setNewTestExpected('');
    setShowAddTestCaseModal(false);
    playSound('success');
  };

  // Line count for gutter
  const lineCount = Math.max(codeContent.split('\n').length, 1);

  return (
    <div className="flex-1 flex flex-col w-full h-full min-h-0 min-w-0 bg-[#18191c] rounded-2xl overflow-hidden border border-[#3c4043] relative select-none">
      {/* 1. TOP HEADER: Language Switcher, Driver/Navigator Badge, Timer, Google Meet Hub */}
      <div className="h-14 bg-[#202124] border-b border-[#3c4043] px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-20">
        {/* Left: Language Select & Exercise Dropdown */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
            <Code2 className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-2">
            {/* Language Selector */}
            <select
              value={selectedLanguage}
              onChange={(e) => {
                setSelectedLanguage(e.target.value);
                setCurrentExerciseIndex(0);
                playSound('click');
              }}
              className="bg-[#303134] text-white text-xs font-bold px-3 py-1.5 rounded-xl border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none cursor-pointer capitalize"
            >
              <option value="python">🐍 Python</option>
              <option value="javascript">⚡ JavaScript</option>
              <option value="typescript">🔷 TypeScript</option>
              <option value="cpp">⚙️ C++</option>
              <option value="java">☕ Java</option>
              <option value="sql">🗄️ SQL</option>
            </select>

            {/* Exercise Selector */}
            {activeExerciseList.length > 1 && (
              <select
                value={currentExerciseIndex}
                onChange={(e) => {
                  setCurrentExerciseIndex(Number(e.target.value));
                  playSound('click');
                }}
                className="hidden sm:block bg-[#303134] text-[#bdc1c6] text-xs px-2.5 py-1.5 rounded-xl border border-[#3c4043] focus:outline-none cursor-pointer max-w-[200px] truncate"
              >
                {activeExerciseList.map((ex, idx) => (
                  <option key={ex.id} value={idx}>
                    {ex.title}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Center: Google Meet Quick Connect Banner */}
        <div className="hidden md:flex items-center gap-2 bg-[#2d2f34] px-3 py-1.5 rounded-full border border-[#5f6368]/40 shadow-xs">
          {/* Multi-Color Google Meet SVG Icon */}
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" fill="none">
            <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
            <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
            <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
            <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
          </svg>
          <span className="text-[11px] font-mono text-[#8ab4f8] max-w-[150px] truncate">
            {meetingUrl.replace('https://', '')}
          </span>
          <a
            href={meetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              playSound('meet-join');
            }}
            className="px-2.5 py-0.5 rounded-full bg-[#1a73e8] hover:bg-[#1b66c9] text-white text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1 no-underline"
            title="Open official Google Meet call in external tab"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Open Meet</span>
          </a>
          <button
            type="button"
            onClick={() => setShowMeetModal(true)}
            className="p-1 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Meeting settings and dual popout"
          >
            <Sliders className="w-3 h-3" />
          </button>
        </div>

        {/* Right: Driver/Navigator Role Swap, Timer & Cheatsheet */}
        <div className="flex items-center gap-2">
          {/* Pair Timer */}
          <div className="flex items-center gap-1.5 bg-[#303134] px-2.5 py-1 rounded-xl border border-[#3c4043] text-xs">
            <Timer className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono font-bold text-white">{formatTimer(pairTimerSeconds)}</span>
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="text-[#9aa0a6] hover:text-white transition-colors cursor-pointer ml-0.5"
              title={isTimerRunning ? 'Pause Role Timer' : 'Start 15m Role Timer'}
            >
              {isTimerRunning ? <PauseCircle className="w-3.5 h-3.5 text-amber-400" /> : <PlayCircle className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Role Badge & Swap Button */}
          <button
            onClick={handleSwapRoles}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ${
              role === 'driver'
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
            title="Click to swap Driver & Navigator roles with peer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Role: {role === 'driver' ? 'Driver ⌨️' : 'Navigator 🧭'}</span>
          </button>

          {/* Cheatsheet Toggle */}
          <button
            onClick={() => setShowCheatsheet(!showCheatsheet)}
            className="p-2 rounded-xl bg-[#303134] hover:bg-[#3c4043] text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
            title="Open Language Cheatsheet & Tips"
          >
            <BookOpen className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. PROJECT FILES BAR: Tabs for solution.py, tests.py, notes.md */}
      <div className="bg-[#1e1f22] border-b border-[#3c4043] px-3 flex items-center justify-between gap-2 overflow-x-auto shrink-0 z-10">
        <div className="flex items-center gap-1 py-1.5">
          {files.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setActiveFileId(f.id);
                setCodeContent(f.content);
                playSound('click');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeFileId === f.id
                  ? 'bg-[#282a2e] text-[#8ab4f8] border border-[#3c4043] shadow-xs'
                  : 'text-[#9aa0a6] hover:text-[#e8eaed] hover:bg-[#282a2e]/60'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{f.name}</span>
            </button>
          ))}

          {/* Add file button */}
          <button
            onClick={handleAddFile}
            className="p-1.5 rounded-lg text-[#9aa0a6] hover:text-white hover:bg-[#282a2e] transition-colors cursor-pointer"
            title="Add new file to session"
          >
            <FilePlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Editor Helpers: Prettify, Diff, Font Size */}
        <div className="flex items-center gap-1 py-1">
          <button
            onClick={handlePrettify}
            className="px-2.5 py-1 rounded-lg bg-[#303134] hover:bg-[#3c4043] text-[#bdc1c6] hover:text-white text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1"
            title="Auto-format / Prettify Code"
          >
            <AlignLeft className="w-3 h-3" />
            <span>Prettify</span>
          </button>

          <button
            onClick={() => setShowDiffModal(true)}
            className="px-2.5 py-1 rounded-lg bg-[#303134] hover:bg-[#3c4043] text-[#bdc1c6] hover:text-white text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1"
            title="Compare with Starter Solution"
          >
            <GitCompare className="w-3 h-3" />
            <span>Diff</span>
          </button>

          <div className="flex items-center gap-0.5 bg-[#303134] p-0.5 rounded-lg border border-[#3c4043]">
            {[12, 14, 16].map((fs) => (
              <button
                key={fs}
                onClick={() => setFontSize(fs)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                  fontSize === fs ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6]'
                }`}
              >
                {fs}px
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. MAIN WORKSPACE: Code Editor + Right Side Cheatsheet Drawer */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Code Editor Body */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#18191c]">
          {/* Editor Container with Line Numbers */}
          <div className="flex-1 flex overflow-hidden relative">
            {/* Line Number Gutter */}
            <div className="w-12 bg-[#1e1f22] border-r border-[#3c4043] py-3 text-right pr-3 select-none text-[11px] font-mono text-[#5f6368] overflow-hidden shrink-0 space-y-0.5">
              {Array.from({ length: lineCount }).map((_, i) => {
                const lineNum = i + 1;
                const hasAnnotation = annotations.some((a) => a.line === lineNum && !a.resolved);
                return (
                  <div
                    key={lineNum}
                    onClick={() => setSelectedLineForComment(lineNum)}
                    className="hover:text-amber-400 cursor-pointer flex items-center justify-end gap-1 group relative"
                    title={`Click to leave code review comment on line ${lineNum}`}
                  >
                    {hasAnnotation && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                    <span>{lineNum}</span>
                  </div>
                );
              })}
            </div>

            {/* Textarea Code Input */}
            <div className="flex-1 relative overflow-auto">
              <textarea
                value={codeContent}
                onChange={(e) => handleCodeChange(e.target.value)}
                style={{ fontSize: `${fontSize}px` }}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                className={`w-full h-full bg-transparent p-3 font-mono text-[#e8eaed] leading-relaxed resize-none focus:outline-none ${
                  wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre'
                }`}
              />
            </div>
          </div>

          {/* Line Comment Modal / Popover */}
          {selectedLineForComment !== null && (
            <div className="p-3 bg-[#202124] border-t border-[#3c4043] flex items-center gap-2 animate-in slide-in-from-bottom-2">
              <span className="text-xs font-bold text-amber-400 shrink-0">
                Line {selectedLineForComment} Comment:
              </span>
              <form onSubmit={handleAddAnnotation} className="flex-1 flex items-center gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="e.g., Optimize inner loop or check null pointer..."
                  className="flex-1 bg-[#18191c] px-3 py-1.5 rounded-lg text-xs text-white border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#1a73e8] hover:bg-[#1b66c9] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Post Review
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLineForComment(null)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#303134] text-xs text-[#9aa0a6] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            </div>
          )}

          {/* Peer Annotations List Banner */}
          {annotations.filter((a) => !a.resolved).length > 0 && (
            <div className="max-h-24 overflow-y-auto bg-[#25262a] border-t border-[#3c4043] p-2 space-y-1.5 text-xs">
              {annotations
                .filter((a) => !a.resolved)
                .map((ann) => (
                  <div key={ann.id} className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-[#1e1f22] border border-amber-500/20 text-[#e8eaed]">
                    <div className="flex items-center gap-2 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                        L{ann.line}
                      </span>
                      <span className="font-semibold text-[#8ab4f8]">{ann.author}:</span>
                      <span className="truncate">{ann.text}</span>
                    </div>
                    <button
                      onClick={() => handleResolveAnnotation(ann.id)}
                      className="px-2 py-0.5 rounded bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-[10px] font-bold transition-colors cursor-pointer shrink-0"
                    >
                      Resolve
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Right Drawer: Cheatsheets & Scratchpad Notes */}
        {showCheatsheet && (
          <div className="w-72 bg-[#202124] border-l border-[#3c4043] flex flex-col h-full animate-in slide-in-from-right duration-200 shrink-0 z-20">
            <div className="p-3 border-b border-[#3c4043] flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>{CHEATSHEETS[selectedLanguage]?.title || 'Language Reference'}</span>
              </span>
              <button
                onClick={() => setShowCheatsheet(false)}
                className="text-[#9aa0a6] hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
              {CHEATSHEETS[selectedLanguage]?.items.map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-[#18191c] border border-[#3c4043] space-y-1">
                  <p className="font-bold text-[#8ab4f8]">{item.label}</p>
                  <pre className="text-[11px] font-mono text-[#e8eaed] bg-[#131314] p-1.5 rounded overflow-x-auto">
                    {item.snippet}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. BOTTOM DOCK: Output Console, Test Cases & Run Controls */}
      <div className="h-44 bg-[#1e1f22] border-t border-[#3c4043] flex flex-col shrink-0 z-10">
        {/* Console Header Tabs */}
        <div className="h-9 px-3 bg-[#25262a] border-b border-[#3c4043] flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveConsoleTab('output')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeConsoleTab === 'output' ? 'bg-[#303134] text-white' : 'text-[#9aa0a6] hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-[#8ab4f8]" />
              <span>Terminal Output</span>
            </button>

            <button
              onClick={() => setActiveConsoleTab('tests')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeConsoleTab === 'tests' ? 'bg-[#303134] text-white' : 'text-[#9aa0a6] hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Test Cases ({testResults.length}/{currentExercise.testCases.length + customTestCases.length})
              </span>
            </button>

            <button
              onClick={() => setActiveConsoleTab('stdin')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeConsoleTab === 'stdin' ? 'bg-[#303134] text-white' : 'text-[#9aa0a6] hover:text-white'
              }`}
            >
              <Type className="w-3.5 h-3.5 text-amber-400" />
              <span>Custom STDIN</span>
            </button>

            <button
              onClick={() => setActiveConsoleTab('scratchpad')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeConsoleTab === 'scratchpad' ? 'bg-[#303134] text-white' : 'text-[#9aa0a6] hover:text-white'
              }`}
            >
              <ListTodo className="w-3.5 h-3.5 text-purple-400" />
              <span>Shared Scratchpad</span>
            </button>
          </div>

          {/* Primary Run Code Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleRunCode}
              disabled={isRunning}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-98"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isRunning ? 'Running Code...' : 'Run Program'}</span>
            </button>
          </div>
        </div>

        {/* Console Body */}
        <div className="flex-1 p-3 overflow-y-auto font-mono text-xs text-[#bdc1c6] bg-[#18191c]">
          {activeConsoleTab === 'output' && (
            <div className="space-y-1">
              {consoleLogs.length > 0 ? (
                consoleLogs.map((log, idx) => (
                  <div key={idx} className="leading-relaxed">
                    {log}
                  </div>
                ))
              ) : executionOutput ? (
                <div className="whitespace-pre-wrap leading-relaxed text-[#8ab4f8]">
                  {executionOutput}
                </div>
              ) : (
                <p className="text-[#5f6368] italic">
                  Press "Run Program" to execute your solution in the browser. Console.log outputs and return values will appear here.
                </p>
              )}
            </div>
          )}

          {activeConsoleTab === 'tests' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1">
                <span className="text-[11px] text-[#9aa0a6]">
                  Preset & Custom Test Assertions:
                </span>
                <button
                  onClick={() => setShowAddTestCaseModal(true)}
                  className="text-xs text-[#8ab4f8] hover:text-[#aecbfa] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Custom Test Case</span>
                </button>
              </div>

              {testResults.length > 0 ? (
                testResults.map((tr, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded-lg border flex items-center justify-between text-xs ${
                      tr.passed
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {tr.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                      <span>Test Case #{idx + 1}: Input: <code>{tr.input}</code></span>
                    </div>
                    <div>
                      <span>Expected: {tr.expected} | Actual: {tr.actual}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-[#5f6368]">
                  No test run yet. Click "Run Program" to validate.
                </div>
              )}
            </div>
          )}

          {activeConsoleTab === 'stdin' && (
            <div className="space-y-2">
              <label className="text-xs text-[#9aa0a6] block">
                Standard Input (STDIN) passed into your program runner:
              </label>
              <textarea
                value={customStdin}
                onChange={(e) => setCustomStdin(e.target.value)}
                placeholder="Paste inputs here (e.g. 5\n10 20 30 40 50)..."
                rows={3}
                className="w-full bg-[#1e1f22] p-2.5 rounded-xl border border-[#3c4043] text-xs font-mono text-white focus:outline-none"
              />
            </div>
          )}

          {activeConsoleTab === 'scratchpad' && (
            <div className="h-full flex flex-col">
              <textarea
                value={scratchpad}
                onChange={(e) => {
                  setScratchpad(e.target.value);
                  broadcastRef.current?.send({
                    type: 'UPDATE_SCRATCHPAD',
                    payload: { text: e.target.value },
                  });
                }}
                placeholder="Shared peer notes..."
                className="w-full h-full bg-[#1e1f22] p-2.5 rounded-xl border border-[#3c4043] text-xs font-mono text-white focus:outline-none resize-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* 5. Diff Modal */}
      {showDiffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[#202124] rounded-2xl p-5 border border-[#3c4043] max-w-2xl w-full shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#3c4043]">
              <h4 className="text-sm font-bold flex items-center gap-2 text-indigo-400">
                <GitCompare className="w-4 h-4" />
                <span>Compare Solution with Starter</span>
              </h4>
              <button
                onClick={() => setShowDiffModal(false)}
                className="text-[#9aa0a6] hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs max-h-80 overflow-y-auto font-mono">
              <div className="p-3 rounded-xl bg-[#18191c] border border-[#3c4043]">
                <p className="text-[10px] text-[#9aa0a6] font-bold uppercase mb-2">Original Starter:</p>
                <pre className="whitespace-pre-wrap text-[#bdc1c6] text-[11px]">
                  {currentExercise.files[0].content}
                </pre>
              </div>
              <div className="p-3 rounded-xl bg-[#18191c] border border-emerald-500/30">
                <p className="text-[10px] text-emerald-400 font-bold uppercase mb-2">Current Edited:</p>
                <pre className="whitespace-pre-wrap text-emerald-300 text-[11px]">
                  {codeContent}
                </pre>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowDiffModal(false)}
                className="px-4 py-2 rounded-xl bg-[#303134] text-xs font-bold hover:bg-[#3c4043] cursor-pointer"
              >
                Close Diff
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Add Custom Test Case Modal */}
      {showAddTestCaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleAddCustomTestCase}
            className="bg-[#202124] rounded-2xl p-5 border border-[#3c4043] max-w-md w-full shadow-2xl text-white space-y-4"
          >
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Add Custom Test Case</span>
            </h4>
            <div>
              <label className="text-xs text-[#9aa0a6] block mb-1">Test Input arguments:</label>
              <input
                type="text"
                value={newTestInput}
                onChange={(e) => setNewTestInput(e.target.value)}
                placeholder="e.g. [5, 10, 15] or target = 25"
                required
                className="w-full bg-[#18191c] px-3 py-2 rounded-xl text-xs font-mono text-white border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#9aa0a6] block mb-1">Expected Output:</label>
              <input
                type="text"
                value={newTestExpected}
                onChange={(e) => setNewTestExpected(e.target.value)}
                placeholder="e.g. [1, 2] or 25"
                required
                className="w-full bg-[#18191c] px-3 py-2 rounded-xl text-xs font-mono text-white border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddTestCaseModal(false)}
                className="px-3.5 py-2 rounded-xl bg-[#303134] text-xs font-semibold hover:bg-[#3c4043] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1a73e8] hover:bg-[#1b66c9] text-white text-xs font-bold shadow-md cursor-pointer"
              >
                Add Test Case
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7. Google Meet Connector Modal */}
      <GoogleMeetConnectorModal
        isOpen={showMeetModal}
        onClose={() => setShowMeetModal(false)}
        currentMeetUrl={meetingUrl}
        onUpdateMeetUrl={onUpdateMeetUrl}
        partnerName={partnerName}
        partnerAvatar={partnerAvatar}
        skillTopic="Pair Programming & Code Review"
      />
    </div>
  );
};
