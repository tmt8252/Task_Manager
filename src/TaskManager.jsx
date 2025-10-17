import React, { useEffect, useState } from "react";
import { supabase } from './supabase-client'

const TaskManager = ({ session }) => {
    // const [tasks, setTasks] = useState([]);
    // const [title, setTitle] = useState("");
    // const [description, setDescription] = useState("");
    // const [editIndex, setEditIndex] = useState(null);

    const [newTask, setNewTask] = useState({ title: "", description: "" });
    const [tasks, setTasks] = useState([]);
    // const [newDescription, setNewDescription] = useState("")
    const [editDescriptions, setEditDescriptions] = useState({})

    const handleSubmit = async (e) => {
        e.preventDefault()

        const { error } = await supabase
            .from("tasks")
            .insert({ ...newTask, email: session.user.email })
            .select()
            .single()
        if (error) {
            console.log("Error adding task: ", error.message);
            return;
        }


        setNewTask({ title: "", description: "" })

    }

    const deleteTask = async (id) => {
        const { error } = await supabase.from("tasks").delete().eq("id", id)
        if (error) {
            console.log("Error deleting task: ", error.message);
            return;
        }

    }

    const editTask = async (id) => {
        const descriptionToSave = editDescriptions[id] || ""

        if (!descriptionToSave.trim()) {
            alert("Please enter a description before saving.");
            return;
        }
        const { error } = await supabase.from("tasks").update({ description: descriptionToSave }).eq("id", id)
        if (error) {
            console.log("Error editing task: ", error.message);
            return;
        }
        setEditDescriptions((prev) => ({ ...prev, [id]: "" }))

    }


    const fetchTasks = async () => {
        const { error, data } = await supabase
            .from("tasks")
            .select("*")
            .eq("email", session.user.email) // filter by user
            .order("created_at", { ascending: true })

        if (error) {
            console.log("Error reading task: ", error.message);
            return;
        }
        setTasks(data)

    }

    useEffect(() => {
        fetchTasks();
    }, [])

    // useEffect(() => {
    //     const channel = supabase.channel("tasksChannel")
    //     channel
    //         .on(
    //             "postgres_changes",
    //             { event: "INSERT", schema: "public", table: "tasks" },
    //             (payload) => {
    //                 const newTask = payload.new;
    //                 setTasks((prev) => [...prev, newTask]);
    //             }
    //         )
    //         .subscribe((status) => {
    //             console.log("Subscription: ", status);
    //         });
    // }, [])

    useEffect(() => {
        const channel = supabase
            .channel("tasksChannel", {
                config: {
                    broadcast: { self: true },
                    presence: { key: session?.user?.email },
                },
            })
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "tasks" },
                (payload) => {
                    console.log("Realtime payload:", payload);

                    if (payload.eventType === "INSERT") {
                        setTasks((prev) => [...prev, payload.new]);
                    } else if (payload.eventType === "UPDATE") {
                        setTasks((prev) =>
                            prev.map((t) => (t.id === payload.new.id ? payload.new : t))
                        );
                    } else if (payload.eventType === "DELETE") {
                        setTasks((prev) => prev.filter((t) => t.id !== payload.old.id));
                    }
                }
            );

        const setupChannel = async () => {
            const status = await channel.subscribe((status) => {
                console.log("Channel status changed:", status);
            });

            // Explicitly join once subscribed (required in latest versions)
            if (status === "SUBSCRIBED") {
                console.log("Realtime subscribed ✅");
            } else {
                console.warn("Subscription stuck in:", channel.state);
            }
        };

        setupChannel();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [session]);



    // const handleAddTask = () => {
    //     if (!title.trim() || !description.trim()) return;

    //     const newTask = { title, description };

    //     if (editIndex !== null) {
    //         const updatedTasks = [...tasks];
    //         updatedTasks[editIndex] = newTask;
    //         setTasks(updatedTasks);
    //         setEditIndex(null);
    //     } else {
    //         setTasks([...tasks, newTask]);
    //     }

    //     setTitle("");
    //     setDescription("");
    // };

    // const handleEdit = (index) => {
    //     setTitle(tasks[index].title);
    //     setDescription(tasks[index].description);
    //     setEditIndex(index);
    // };

    // const handleDelete = (index) => {
    //     setTasks(tasks.filter((_, i) => i !== index));
    // };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center text-white px-4 py-8">
            <h1 className="text-2xl md:text-3xl font-semibold mb-6 text-center">
                Task Manager CRUD
            </h1>

            <div className="w-full max-w-md md:max-w-lg lg:max-w-xl">
                {/* Task Form */}
                <form onSubmit={handleSubmit} className="space-y-3">
                    <input
                        type="text"
                        placeholder="Task Title"
                        value={newTask.title}
                        onChange={(e) =>
                            setNewTask((prev) => ({ ...prev, title: e.target.value }))
                        }
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 text-sm sm:text-base"
                    />
                    <textarea
                        placeholder="Task Description"
                        value={newTask.description}
                        onChange={(e) =>
                            setNewTask((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 text-sm sm:text-base"
                        rows={3}
                    />
                    <button
                        type="submit"
                        className="w-full bg-gray-950 hover:bg-gray-800 border border-gray-700 py-2 rounded-md transition text-sm sm:text-base font-medium"
                    >
                        Add Task
                    </button>
                </form>

                {/* Task List */}
                <div className="mt-8 space-y-4">
                    {tasks.map((task, index) => (
                        <div
                            key={index}
                            className="p-4 bg-gray-800 border border-gray-700 rounded-md transition hover:shadow-md"
                        >
                            <h2 className="font-semibold text-gray-200 text-lg text-center sm:text-xl break-words">{task.title}</h2>
                            <p className="text-gray-400 mb-6 mt-2 break-words text-center text-sm sm:text-base">
                                {task.description}
                            </p>

                            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 space-y-2 sm:space-y-0">
                                <textarea
                                    placeholder="Edit description..."
                                    className="border border-gray-600 p-2 rounded-md bg-gray-900 text-sm w-full sm:w-auto sm:flex-1 focus:outline-none focus:ring-1 focus:ring-gray-500"
                                    rows={2}
                                    value={editDescriptions[task.id] || ""}
                                    onChange={(e) => 
                                        setEditDescriptions((prev)=> ({ ...prev, [task.id]: e.target.value}))
                                    }
                                />
                                <div className="flex space-x-2 justify-end sm:justify-start">
                                    <button
                                        onClick={() => editTask(task.id)}
                                        className="bg-gray-950 hover:bg-gray-700 px-4 py-2 rounded-md text-sm transition"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => deleteTask(task.id)}
                                        className="bg-gray-950 hover:bg-gray-700 px-4 py-2 rounded-md text-sm transition"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

    );
};

export default TaskManager;
