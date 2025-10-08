import useEmblaCarousel from "embla-carousel-react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  Circle,
} from "lucide-react";
import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { ToolOutput } from "../../types/openai";

interface TaskListCarouselProps {
  appName: string;
}

interface TaskListState {
  tasks: {
    detail: string;
    status: "pending" | "in_progress" | "completed";
  }[];
}

interface VersionedTaskListState extends TaskListState {
  __v: number;
}

// Use this for the html template for the task list carousel when registering the resource
export const TaskListCarouselHtmlTemplate = (js: string) => `
<div id="task-list-carousel-root"></div>
<script type="module">${js}</script>
`;

export const TaskListCarousel = ({ appName }: TaskListCarouselProps) => {
  const toolInput = window.openai?.toolInput;
  const toolOutput = window.openai?.toolOutput as ToolOutput<TaskListState>;
  const initialState: TaskListState = (window.openai
    ?.widgetState as TaskListState) ??
    toolOutput ?? {
      tasks: [],
    };

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    loop: false,
    containScroll: "trimSnaps",
    slidesToScroll: "auto",
    dragFree: false,
  });
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  async function persistTasks(tasks: TaskListState["tasks"]) {
    await window.openai?.setWidgetState<VersionedTaskListState>({
      __v: 1,
      tasks,
    });
  }

  useEffect(() => {
    persistTasks(initialState.tasks);
  }, [initialState.tasks]);

  React.useEffect(() => {
    if (!emblaApi) return;
    const updateButtons = () => {
      setCanPrev(emblaApi.canScrollPrev());
      setCanNext(emblaApi.canScrollNext());
    };
    updateButtons();
    emblaApi.on("select", updateButtons);
    emblaApi.on("reInit", updateButtons);
    return () => {
      emblaApi.off("select", updateButtons);
      emblaApi.off("reInit", updateButtons);
    };
  }, [emblaApi]);

  return (
    <div
      data-testid={appName}
      className="antialiased relative w-full text-black py-5"
    >
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4 items-stretch">
          {initialState.tasks?.map((task, index) => (
            <TaskCard key={`${task.detail}-${index}`} task={task} />
          ))}
        </div>
      </div>
      {/* Edge gradients */}
      <div
        aria-hidden
        className={
          "pointer-events-none absolute inset-y-0 left-0 w-3 z-[5] transition-opacity duration-200 " +
          (canPrev ? "opacity-100" : "opacity-0")
        }
      >
        <div
          className="h-full w-full border-l border-black/15 bg-gradient-to-r from-black/10 to-transparent"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
          }}
        />
      </div>
      <div
        aria-hidden
        className={
          "pointer-events-none absolute inset-y-0 right-0 w-3 z-[5] transition-opacity duration-200 " +
          (canNext ? "opacity-100" : "opacity-0")
        }
      >
        <div
          className="h-full w-full border-r border-black/15 bg-gradient-to-l from-black/10 to-transparent"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
          }}
        />
      </div>
      {canPrev && (
        <button
          aria-label="Previous"
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center h-8 w-8 rounded-full bg-white text-black shadow-lg ring ring-black/5 hover:bg-white"
          onClick={() => emblaApi && emblaApi.scrollPrev()}
          type="button"
        >
          <ArrowLeft
            strokeWidth={1.5}
            className="h-4.5 w-4.5"
            aria-hidden="true"
          />
        </button>
      )}
      {canNext && (
        <button
          aria-label="Next"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center h-8 w-8 rounded-full bg-white text-black shadow-lg ring ring-black/5 hover:bg-white"
          onClick={() => emblaApi && emblaApi.scrollNext()}
          type="button"
        >
          <ArrowRight
            strokeWidth={1.5}
            className="h-4.5 w-4.5"
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
};

const TaskCard = ({
  task,
}: {
  task: { detail: string; status: "pending" | "in_progress" | "completed" };
}) => {
  if (!task) return null;

  const getStatusIcon = () => {
    switch (task.status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-600" />;
      default:
        return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = () => {
    switch (task.status) {
      case "completed":
        return "bg-green-50 border-green-200";
      case "in_progress":
        return "bg-blue-50 border-blue-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="min-w-[280px] select-none max-w-[280px] w-[75vw] sm:w-[280px] self-stretch flex flex-col">
      <div
        className={`w-full p-4 rounded-2xl border-2 ${getStatusColor()} shadow-sm`}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">{getStatusIcon()}</div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 mb-2">
              {task.detail}
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  task.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : task.status === "in_progress"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {task.status.replace("_", " ")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
