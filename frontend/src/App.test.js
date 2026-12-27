import userReducer, {
  setId,
  setUserType,
  setStoreEmail,
  setLogin,
  logout,
} from "./store/userSlice";
import testReducer, {
  saveAnswer,
  updateProctoring,
  resetTest,
} from "./store/testSlice";

describe("userSlice", () => {
  test("handles login and logout state transitions", () => {
    let state = userReducer(undefined, setLogin());
    state = userReducer(state, setUserType("student"));
    state = userReducer(state, setStoreEmail("student1.demo@proctorai.edu"));
    state = userReducer(state, setId("abc123"));

    expect(state.loggedIn).toBe(true);
    expect(state.user_type).toBe("student");
    expect(state.email).toBe("student1.demo@proctorai.edu");
    expect(state.id).toBe("abc123");

    const loggedOut = userReducer(state, logout());
    expect(loggedOut).toEqual({
      id: "",
      user_type: "",
      email: "",
      loggedIn: false,
    });
  });
});

describe("testSlice", () => {
  test("saves multi-choice and single-choice answers without wiping existing selection", () => {
    let state = testReducer(undefined, { type: "@@INIT" });
    state = testReducer(
      state,
      saveAnswer({ questionId: "q1", answer: "A,B", isMultiple: true })
    );
    expect(state.answers.q1).toBe("A,B");

    state = testReducer(
      state,
      updateProctoring({ face_score: 1, tab_score: 2 })
    );
    expect(state.face_score).toBe(1);
    expect(state.tab_score).toBe(2);

    state = testReducer(state, resetTest());
    expect(state.answers).toEqual({});
    expect(state.face_score).toBe(0);
    expect(state.tab_score).toBe(0);
  });
});
