import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Project, Section } from "@/types/models";

// T094: Enhanced project & section store tests — async CRUD, optimistic updates
// RED phase: tests reference fetchProjects, createProjectAsync, updateProjectAsync,
// deleteProjectAsync, archiveProject, getProjectProgress, and async section methods
// which do NOT exist on the store yet.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: overrides.id ?? "proj-1",
    name: overrides.name ?? "Test Project",
    colorHex: "#FF0000",
    icon: "📁",
    iconType: 1,
    viewMode: 0,
    isArchived: false,
    isInbox: false,
    isShared: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    ...overrides,
  };
}

function makeSection(overrides: Partial<Section> = {}): Section {
  return {
    id: overrides.id ?? "section-1",
    name: overrides.name ?? "Test Section",
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    projectId: overrides.projectId ?? "proj-1",
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Project Store — Enhanced Async Operations", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -------------------------------------------------------------------------
  // Existing functionality (GREEN — should pass against current store)
  // -------------------------------------------------------------------------

  describe("existing basic CRUD", () => {
    it("addProject adds a project to the store immediately", async () => {
      const { useProjectStore } = await import("@/lib/store");
      const project = makeProject({ id: "proj-add" });

      act(() => {
        useProjectStore.getState().addProject(project);
      });

      const projects = useProjectStore.getState().projects;
      expect(projects).toHaveLength(1);
      expect(projects[0].id).toBe("proj-add");
      expect(projects[0].name).toBe("Test Project");
    });

    it("deleteProject removes a project from the store", async () => {
      const { useProjectStore } = await import("@/lib/store");
      const project = makeProject({ id: "proj-del" });

      act(() => {
        useProjectStore.getState().addProject(project);
      });

      expect(useProjectStore.getState().projects).toHaveLength(1);

      act(() => {
        useProjectStore.getState().deleteProject("proj-del");
      });

      expect(useProjectStore.getState().projects).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  // NEW async functionality (RED — these reference methods that don't exist)
  // -------------------------------------------------------------------------

  describe("fetchProjects", () => {
    it("should fetch projects from API and populate the store", async () => {
      const remoteProjects = [
        makeProject({ id: "remote-1", name: "Remote Project 1" }),
        makeProject({ id: "remote-2", name: "Remote Project 2" }),
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ projects: remoteProjects }),
      });

      const { useProjectStore } = await import("@/lib/store");

      // fetchProjects does NOT exist yet — this will fail
      await act(async () => {
        await useProjectStore.getState().fetchProjects();
      });

      const projects = useProjectStore.getState().projects;
      expect(projects).toHaveLength(2);
      expect(projects[0].id).toBe("remote-1");
      expect(projects[1].id).toBe("remote-2");
      expect(useProjectStore.getState().loading).toBe(false);
      expect(mockFetch).toHaveBeenCalledWith("/api/projects", expect.any(Object));
    });
  });

  describe("createProjectAsync (optimistic)", () => {
    it("should add the project optimistically before API resolves", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ project: makeProject({ id: "server-proj-1" }) }),
      });

      const { useProjectStore } = await import("@/lib/store");

      // createProjectAsync does NOT exist yet — this will fail
      const createPromise = act(async () => {
        return useProjectStore.getState().createProjectAsync(
          makeProject({ id: "optimistic-proj-1", name: "New Optimistic Project" })
        );
      });

      // Project should appear immediately (optimistic)
      const projectsBeforeResolve = useProjectStore.getState().projects;
      expect(
        projectsBeforeResolve.some((p) => p.name === "New Optimistic Project")
      ).toBe(true);

      await createPromise;

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/projects",
        expect.objectContaining({ method: "POST" })
      );
    });

    it("should roll back optimistic add on API failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Internal Server Error" }),
      });

      const { useProjectStore } = await import("@/lib/store");

      // createProjectAsync does NOT exist yet — this will fail
      await act(async () => {
        await useProjectStore
          .getState()
          .createProjectAsync(
            makeProject({ id: "fail-proj-1", name: "Will Fail" })
          );
      });

      // After rollback, the project should no longer be in the store
      const projects = useProjectStore.getState().projects;
      expect(projects.find((p) => p.id === "fail-proj-1")).toBeUndefined();
      expect(useProjectStore.getState().error).toBeTruthy();
    });
  });

  describe("updateProjectAsync (optimistic)", () => {
    it("should apply changes optimistically before API resolves", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          project: makeProject({ id: "proj-u1", name: "Updated Name" }),
        }),
      });

      const { useProjectStore } = await import("@/lib/store");

      // Seed a project
      act(() => {
        useProjectStore
          .getState()
          .addProject(makeProject({ id: "proj-u1", name: "Original Name" }));
      });

      // updateProjectAsync does NOT exist yet — this will fail
      await act(async () => {
        await useProjectStore
          .getState()
          .updateProjectAsync("proj-u1", { name: "Updated Name" });
      });

      const project = useProjectStore
        .getState()
        .projects.find((p) => p.id === "proj-u1");
      expect(project?.name).toBe("Updated Name");
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/projects/proj-u1",
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("should roll back optimistic update on API failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Server Error" }),
      });

      const { useProjectStore } = await import("@/lib/store");

      act(() => {
        useProjectStore
          .getState()
          .addProject(makeProject({ id: "proj-u2", name: "Original Name" }));
      });

      // updateProjectAsync does NOT exist yet — this will fail
      await act(async () => {
        await useProjectStore
          .getState()
          .updateProjectAsync("proj-u2", { name: "Bad Update" });
      });

      // Should revert to original name after rollback
      const project = useProjectStore
        .getState()
        .projects.find((p) => p.id === "proj-u2");
      expect(project?.name).toBe("Original Name");
    });
  });

  describe("deleteProjectAsync (optimistic)", () => {
    it("should remove project optimistically and roll back on failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Delete failed" }),
      });

      const { useProjectStore } = await import("@/lib/store");

      act(() => {
        useProjectStore
          .getState()
          .addProject(makeProject({ id: "proj-d1", name: "To Delete" }));
      });

      // deleteProjectAsync does NOT exist yet — this will fail
      await act(async () => {
        await useProjectStore.getState().deleteProjectAsync("proj-d1");
      });

      // Should be restored after rollback because API failed
      const project = useProjectStore
        .getState()
        .projects.find((p) => p.id === "proj-d1");
      expect(project).toBeDefined();
      expect(project?.name).toBe("To Delete");
    });
  });

  describe("archiveProject", () => {
    it("should set isArchived to true via API", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          project: makeProject({ id: "proj-arch-1", isArchived: true }),
        }),
      });

      const { useProjectStore } = await import("@/lib/store");

      act(() => {
        useProjectStore
          .getState()
          .addProject(
            makeProject({ id: "proj-arch-1", name: "Archive Me", isArchived: false })
          );
      });

      // archiveProject does NOT exist yet — this will fail
      await act(async () => {
        await useProjectStore.getState().archiveProject("proj-arch-1");
      });

      const project = useProjectStore
        .getState()
        .projects.find((p) => p.id === "proj-arch-1");
      expect(project?.isArchived).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/projects/proj-arch-1",
        expect.objectContaining({ method: "PATCH" })
      );
    });
  });

  describe("getProjectProgress", () => {
    it("should return ratio of completed tasks to total tasks", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          tasks: [
            { id: "t1", isCompleted: true },
            { id: "t2", isCompleted: true },
            { id: "t3", isCompleted: false },
            { id: "t4", isCompleted: false },
          ],
        }),
      });

      const { useProjectStore } = await import("@/lib/store");

      act(() => {
        useProjectStore
          .getState()
          .addProject(makeProject({ id: "proj-prog-1" }));
      });

      // getProjectProgress does NOT exist yet — this will fail
      let progress: number | undefined;
      await act(async () => {
        progress = await useProjectStore
          .getState()
          .getProjectProgress("proj-prog-1");
      });

      expect(progress).toBe(0.5); // 2 completed out of 4 total
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/projects/proj-prog-1/tasks",
        expect.any(Object)
      );
    });
  });
});

// ---------------------------------------------------------------------------
// Section Store — Async CRUD
// ---------------------------------------------------------------------------

describe("Section Store — Async Operations", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  describe("addSectionAsync", () => {
    it("should add section optimistically and call API", async () => {
      const newSection = makeSection({
        id: "section-new",
        name: "New Section",
        projectId: "proj-1",
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ section: newSection }),
      });

      const { useSectionStore } = await import("@/lib/store");

      // addSectionAsync does NOT exist yet — this will fail
      await act(async () => {
        await useSectionStore.getState().addSectionAsync(newSection);
      });

      const sections = useSectionStore.getState().sections;
      expect(sections).toHaveLength(1);
      expect(sections[0].id).toBe("section-new");
      expect(sections[0].name).toBe("New Section");
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/projects/proj-1/sections",
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  describe("deleteSectionAsync", () => {
    it("should delete section optimistically and roll back on failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Delete failed" }),
      });

      const { useSectionStore } = await import("@/lib/store");

      act(() => {
        useSectionStore
          .getState()
          .addSection(
            makeSection({ id: "section-del", name: "To Delete", projectId: "proj-1" })
          );
      });

      expect(useSectionStore.getState().sections).toHaveLength(1);

      // deleteSectionAsync does NOT exist yet — this will fail
      await act(async () => {
        await useSectionStore.getState().deleteSectionAsync("section-del");
      });

      // Should be restored after rollback because API failed
      const section = useSectionStore
        .getState()
        .sections.find((s) => s.id === "section-del");
      expect(section).toBeDefined();
      expect(section?.name).toBe("To Delete");
    });
  });
});
