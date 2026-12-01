"""Privacy masks in 1000-pixel desktop coordinates and original recording seconds."""


def redact(x, y, width, height, start=0, end=100):
    return (x, y, width, height, start, end, "white")


def reveal(x, y, width, height, start, end):
    # A foreground panel or menu temporarily covers otherwise private content.
    return (x, y, width, height, start, end, "black")


MENU_BAR = [redact(x - 8, 3, 16, 15) for x in (581, 605, 629, 653, 677, 701, 727, 751)]


def language_masks():
    masks = MENU_BAR + [redact(961, 37, 29, 14), redact(244, 457, 28, 14), redact(228, 435, 57, 16)]
    columns = (397, 474, 551, 628, 704, 781)
    rows = (176, 253, 330, 407, 483, 560)
    applications = [
        (0, 0, 27, 1), (4, 0, 48, 1), (5, 0, 22, 1), (4, 1, 44, 1),
        (5, 1, 62, 1), (1, 2, 36, 1), (2, 2, 39, 1), (4, 2, 36, 1),
        (0, 3, 40, 1), (1, 3, 35, 1), (3, 3, 34, 1), (4, 4, 64, 1),
        (5, 4, 76, 2), (1, 5, 64, 1), (2, 5, 76, 1), (5, 5, 65, 1),
    ]
    for col, row, width, lines in applications:
        x, y = columns[col], rows[row]
        masks += [
            redact(x - 19, y - 19, 38, 38),
            redact(x - width / 2, y + 24, width, min(10 * lines + 4, 593 - (y + 24))),
        ]
    return masks + [
        reveal(358, 224, 285, 225, 1.66, 11), reveal(654, 258, 156, 52, 1.66, 9.21),
        reveal(654, 374, 156, 78, 1.66, 11), reveal(531, 260, 147, 384, 3.04, 5.20),
        reveal(531, 286, 147, 358, 6.81, 9.14),
    ]


def account(start, end):
    return [redact(328, 87, 28, 29, start, end), redact(356, 90, 33, 14, start, end)]


def settings_row(y, right, start, end):
    return [redact(490, y - 8, 16, 16, start, end), redact(510, y - 6, right - 509, 13, start, end)]


def accessibility_masks():
    masks = MENU_BAR + account(4.9, 14.85)
    for y, right in [
        (123, 643), (149, 621), (176, 668), (202, 668), (229, 550), (256, 539),
        (282, 544), (309, 603), (335, 539), (362, 534), (389, 546), (415, 554),
    ]:
        masks += settings_row(y, right, 5.25, 11.98)
        masks += settings_row(y + 26, right, 11.70, 14.85)
    masks += [reveal(480, 248, 168, 176, 7.64, 9.14), reveal(210, 106, 577, 293, 9.83, 11.79)]
    for index, width in enumerate([32, 83, 40, 0, 72, 91, 80, 84, 68, 47, 35, 80, 36, 69, 65]):
        y = 176.6 + 13.25 * index
        if width and y < 360:
            masks += [
                redact(353, y - 6, 13, 12, 9.83, 11.79),
                redact(367, y - 5, width, min(11, 360 - (y - 5)), 9.83, 11.79),
            ]
    return masks


def screen_recording_masks(end):
    masks = MENU_BAR + account(12.5, end)
    for y, right in [
        (114, 533), (167, 643), (194, 621), (220, 550), (247, 576), (273, 540),
        (300, 546), (326, 604), (352, 579), (379, 586), (405, 536), (432, 582),
        (459, 535), (486, 535), (575, 604), (601, 588),
    ]:
        masks += settings_row(y, right, 12.5, end)
    return masks + [
        reveal(481, 249, 166, 174, 15.30, 16.55), reveal(481, 266, 165, 138, 17.05, 18.64),
        reveal(358, 224, 284, 226, 22.25, 23.99), reveal(655, 374, 148, 75, 22.25, 23.99),
    ]
