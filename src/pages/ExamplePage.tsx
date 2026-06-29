import { Container } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import Counter from "../components/Counter";

async function fetchPosts() {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts");
  if (!res.ok) throw new Error("Failed posts");
  return res.json();
}

async function fetchUsers() {
  const res = await fetch("https://jsonplaceholder.typicode.com/users");
  if (!res.ok) throw new Error("Failed users");
  return res.json();
}

async function fetchComments() {
  const res = await fetch("https://jsonplaceholder.typicode.com/comments");
  if (!res.ok) throw new Error("Failed comments");
  return res.json();
}

function ExamplePage() {
  const { data: posts, isLoading: loadingPosts } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  });

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  const { data: comments, isLoading: loadingComments } = useQuery({
    queryKey: ["comments"],
    queryFn: fetchComments,
  });

  if (loadingPosts || loadingUsers || loadingComments) {
    return <div>Loading...</div>;
  }

  // שם משתמש לפי id
  const usersMap = new Map(users.map((u: any) => [u.id, u.name]));

  // תגובות לפי postId
  const commentsByPost = comments.reduce((acc: any, comment: any) => {
    if (!acc[comment.postId]) acc[comment.postId] = [];
    acc[comment.postId].push(comment);
    return acc;
  }, {});

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Counter />
      <h1>Posts</h1>

      {posts.map((post: any) => (
        <div key={post.id} style={{ marginBottom: 40 }}>
          {/* POST */}
          <h2 style={{ fontSize: "1.6rem", fontWeight: "bold", color: "red" }}>{post.title}</h2>
          <small style={{ color: "gray" }}>
            By: {usersMap.get(post.userId) as string}
          </small>

          <p style={{ fontSize: "1.2rem", color: "black" }}>{post.body}</p>

          {/* COMMENTS */}
          <div
            style={{
              marginTop: 12,
              paddingLeft: 12,
              borderLeft: "3px solid #ddd",
            }}
          >
            <h4 style={{ fontSize: "1.4rem", color: "grey" }}>Comments</h4>

            {(commentsByPost[post.id] || []).map((comment: any) => (
              <div key={comment.id} style={{ marginBottom: 10 }}>
                <strong>{comment.name}</strong>
                <p style={{ margin: 0 }}>{comment.body}</p>
                <small style={{ color: "gray" }}>
                  {comment.email}
                </small>
              </div>
            ))}
          </div>
        </div>
      ))}
    </Container>
  );
}

export default ExamplePage;