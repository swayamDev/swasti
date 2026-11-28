import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  categories,
  categoryIcons,
  projects,
  services,
  skills,
  techStack,
  testimonialStats,
  testimonials,
} from "@/data";
import { PERSONAL_INFO } from "@/utils/constants";

const publicFile = (path: string) =>
  existsSync(join(process.cwd(), "public", path));

const expectUniqueIds = (items: { id: number }[]) => {
  const ids = items.map((i) => i.id);
  expect(new Set(ids).size).toBe(ids.length);
};

describe("projects", () => {
  it("have unique ids", () => expectUniqueIds(projects));

  it.each(projects.map((p) => [p.title, p] as const))(
    "%s has an existing image, valid category and technologies",
    (_, project) => {
      expect(publicFile(project.image)).toBe(true);
      expect(categories).toContain(project.category);
      expect(project.category).not.toBe("All");
      expect(project.technologies.length).toBeGreaterThan(0);
      expect(project.description.length).toBeGreaterThan(20);
    },
  );

  it("every category has an icon and at least one project", () => {
    expect(categories[0]).toBe("All");
    categories.forEach((c) => {
      expect(categoryIcons[c]).toBeDefined();
      if (c !== "All") {
        expect(projects.some((p) => p.category === c)).toBe(true);
      }
    });
  });
});

describe("testimonials", () => {
  it("have unique ids", () => expectUniqueIds(testimonials));

  it("have existing images and ratings between 1 and 5", () => {
    testimonials.forEach((t) => {
      expect(publicFile(t.image)).toBe(true);
      expect(Number.isInteger(t.rating)).toBe(true);
      expect(t.rating).toBeGreaterThanOrEqual(1);
      expect(t.rating).toBeLessThanOrEqual(5);
    });
  });

  it("have a stat badge for each testimonial", () => {
    expect(testimonialStats.length).toBeGreaterThanOrEqual(testimonials.length);
  });
});

describe("skills and services", () => {
  it("have unique ids", () => {
    expectUniqueIds(skills);
    expectUniqueIds(services);
  });

  it("contain every skill the Skills section groups by name", () => {
    const required = [
      "Machine Learning",
      "Deep Learning",
      "TensorFlow / Keras",
      "PyTorch",
      "Python",
      "SQL & PostgreSQL",
      "Pandas & NumPy",
      "Data Structures & Algo",
      "FastAPI",
      "Apache Spark",
      "MLOps & Docker",
      "Cloud Platforms",
    ];
    const names = skills.map((s) => s.name);
    required.forEach((name) => expect(names).toContain(name));
  });

  it("tech stack entries have a name and icon", () => {
    techStack.forEach((t) => {
      expect(t.name).toBeTruthy();
      expect(t.icon).toBeDefined();
    });
  });
});

describe("static assets", () => {
  it.each([
    "hero.webp",
    PERSONAL_INFO.resume,
    "web-app-manifest-192x192.png",
    "web-app-manifest-512x512.png",
  ])("public %s exists", (file) => {
    expect(publicFile(file)).toBe(true);
  });

  it.each(["favicon.ico", "icon0.svg", "icon1.png", "apple-icon.png"])(
    "app/%s icon exists",
    (file) => {
      expect(existsSync(join(process.cwd(), "app", file))).toBe(true);
    },
  );
});
