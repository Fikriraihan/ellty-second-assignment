import { useState, useEffect } from "react";
import { Plus, LogIn, UserPlus, LogOut } from "lucide-react";
import { TreeView } from "./components/TreeView";
import { api } from "./api/client";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [trees, setTrees] = useState<NumberTree[]>([]);
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showNewTree, setShowNewTree] = useState(false);
  const [newTreeNumber, setNewTreeNumber] = useState("");

  const loadTrees = async () => {
    const data = await api.getTrees();
    setTrees(data);
  };
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    loadTrees();
  }, []);

  const handleAuth = async () => {
    setError("");

    try {
      const result = isLogin
        ? await api.login(username, password)
        : await api.register(username, password);

      if (result.user) {
        setCurrentUser(result.user);
        localStorage.setItem("user", JSON.stringify(result.user)); // SAVE USER
        setShowAuth(false);
        setUsername("");
        setPassword("");
        loadTrees();
      } else {
        setError(result.error || "Authentication failed");
      }
    } catch (err) {
      setError("Connection error");
      console.error(err);
    }
  };

  const handleLogout = () => {
    api.clearToken();
    setCurrentUser(null);
  };

  const handleCreateTree = async () => {
    const num = parseFloat(newTreeNumber);
    if (isNaN(num)) return;

    await api.createTree(num);
    setShowNewTree(false);
    setNewTreeNumber("");
    loadTrees();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800">Number Trees</h1>
            <div className="flex gap-2">
              {currentUser ? (
                <>
                  <span className="text-gray-600 py-2">
                    Welcome, {currentUser.username}
                  </span>
                  <button
                    onClick={() => setShowNewTree(!showNewTree)}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 flex items-center gap-2"
                  >
                    <Plus size={18} /> New Tree
                  </button>
                  <button
                    onClick={handleLogout}
                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 flex items-center gap-2"
                  >
                    <LogOut size={18} /> Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowAuth(!showAuth)}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2"
                >
                  <LogIn size={18} /> Login / Register
                </button>
              )}
            </div>
          </div>

          {showAuth && !currentUser && (
            <div className="mt-4 p-4 bg-gray-50 rounded">
              <div className="flex gap-4 mb-4">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`px-4 py-2 rounded ${
                    isLogin ? "bg-blue-500 text-white" : "bg-gray-200"
                  }`}
                >
                  <LogIn size={16} className="inline mr-2" /> Login
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`px-4 py-2 rounded ${
                    !isLogin ? "bg-blue-500 text-white" : "bg-gray-200"
                  }`}
                >
                  <UserPlus size={16} className="inline mr-2" /> Register
                </button>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAuth()}
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAuth()}
                  className="w-full border rounded px-3 py-2"
                />
                {error && <div className="text-red-600 text-sm">{error}</div>}
                <button
                  onClick={handleAuth}
                  className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  {isLogin ? "Login" : "Register"}
                </button>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                Demo account: username "demo", password "demo"
              </div>
            </div>
          )}

          {showNewTree && currentUser && (
            <div className="mt-4 p-4 bg-gray-50 rounded">
              <h3 className="font-bold mb-2">Create New Number Tree</h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="any"
                  placeholder="Starting number"
                  value={newTreeNumber}
                  onChange={(e) => setNewTreeNumber(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleCreateTree()}
                  className="flex-1 border rounded px-3 py-2"
                />
                <button
                  onClick={handleCreateTree}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                >
                  Create
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {trees.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              No number trees yet.{" "}
              {currentUser
                ? "Create one to get started!"
                : "Login to create trees."}
            </div>
          ) : (
            trees.map((tree) => (
              <TreeView
                key={tree.id}
                tree={tree}
                currentUser={currentUser}
                onUpdate={loadTrees}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
