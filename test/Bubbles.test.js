var Bubbles = require("../component/Bubbles.js").Bubbles

function getBubbleTexts(root) {
  var nodes = root.querySelectorAll(".bubble-content")
  return Array.prototype.map.call(nodes, function(node) {
    return node.textContent
  })
}

describe("Bubbles", function() {
  var container

  beforeEach(function() {
    jest.useFakeTimers()
    container = document.createElement("div")
    document.body.appendChild(container)
  })

  afterEach(function() {
    jest.clearAllTimers()
    jest.useRealTimers()
    document.body.innerHTML = ""
  })

  test("renders initial and known conversation turns", function() {
    var chat = new Bubbles(container, "chat")
    var convo = {
      ice: {
        says: ["Hi", "Welcome"]
      },
      known: {
        says: ["Here is the answer"]
      }
    }

    chat.talk(convo)
    jest.runAllTimers()
    expect(getBubbleTexts(container)).toEqual(["Hi", "Welcome"])

    chat.answer("known")
    jest.runAllTimers()
    expect(getBubbleTexts(container)).toEqual(["Hi", "Welcome", "Here is the answer"])
  })

  test("calls responseCallbackFn only for unknown keys with updated standingAnswer", function() {
    var onUnknown = jest.fn()
    var chat = new Bubbles(container, "chat", {
      responseCallbackFn: onUnknown
    })
    var convo = {
      ice: {
        says: ["Hi"]
      },
      known: {
        says: ["Matched"]
      }
    }

    chat.talk(convo)
    jest.runAllTimers()

    chat.answer("known")
    jest.runAllTimers()
    expect(onUnknown).not.toHaveBeenCalled()

    chat.answer("unknown")
    expect(onUnknown).toHaveBeenCalledTimes(1)
    expect(onUnknown).toHaveBeenCalledWith(
      {
        input: "unknown",
        convo: convo,
        standingAnswer: "known"
      },
      "unknown"
    )
  })
})
