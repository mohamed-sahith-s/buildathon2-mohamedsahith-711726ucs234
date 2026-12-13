
import pygame
import random
import sys

# Initialize pygame
pygame.init()

# Screen settings
WIDTH = 500
HEIGHT = 700
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Car Racing Game")

clock = pygame.time.Clock()

# Colors
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
GREEN = (30, 130, 50)
GRAY = (70, 70, 70)
YELLOW = (255, 220, 0)
BLUE = (30, 100, 255)
RED = (230, 30, 30)

# Fonts
font = pygame.font.SysFont(None, 40)
small_font = pygame.font.SysFont(None, 28)

# Player car
player = pygame.Rect(220, 550, 50, 90)
player_speed = 6

# Enemy cars
enemies = []
enemy_speed = 5
spawn_timer = 0

# Road markings
road_lines = []
for y in range(-100, HEIGHT, 150):
    road_lines.append(y)

# Score
score = 0
game_over = False


def draw_car(rect, color):
    pygame.draw.rect(screen, color, rect, border_radius=8)

    # Windows
    pygame.draw.rect(
        screen, (150, 220, 255),
        (rect.x + 9, rect.y + 12, 32, 25),
        border_radius=5
    )

    pygame.draw.rect(
        screen, (150, 220, 255),
        (rect.x + 9, rect.y + 52, 32, 20),
        border_radius=5
    )

    # Wheels
    pygame.draw.rect(
        screen, BLACK,
        (rect.x - 5, rect.y + 15, 7, 22)
    )
    pygame.draw.rect(
        screen, BLACK,
        (rect.x + 48, rect.y + 15, 7, 22)
    )
    pygame.draw.rect(
        screen, BLACK,
        (rect.x - 5, rect.y + 55, 7, 22)
    )
    pygame.draw.rect(
        screen, BLACK,
        (rect.x + 48, rect.y + 55, 7, 22)
    )


def reset_game():
    global player, enemies, score
    global enemy_speed, spawn_timer, game_over

    player = pygame.Rect(220, 550, 50, 90)
    enemies = []
    score = 0
    enemy_speed = 5
    spawn_timer = 0
    game_over = False


def draw_road():
    screen.fill(GREEN)

    # Road
    pygame.draw.rect(screen, GRAY, (80, 0, 340, HEIGHT))

    # Road borders
    pygame.draw.line(screen, WHITE, (80, 0), (80, HEIGHT), 5)
    pygame.draw.line(screen, WHITE, (420, 0), (420, HEIGHT), 5)

    # Moving road lines
    for i in range(len(road_lines)):
        road_lines[i] += 7

        if road_lines[i] > HEIGHT:
            road_lines[i] = -100

        pygame.draw.rect(
            screen, YELLOW,
            (245, road_lines[i], 10, 70)
        )


# Main game loop
running = True

while running:

    clock.tick(60)

    # Events
    for event in pygame.event.get():

        if event.type == pygame.QUIT:
            running = False

        if game_over and event.type == pygame.KEYDOWN:
            if event.key == pygame.K_r:
                reset_game()

    if not game_over:

        # Keyboard controls
        keys = pygame.key.get_pressed()

        if keys[pygame.K_LEFT]:
            player.x -= player_speed

        if keys[pygame.K_RIGHT]:
            player.x += player_speed

        if keys[pygame.K_UP]:
            player.y -= player_speed

        if keys[pygame.K_DOWN]:
            player.y += player_speed

        # Keep player inside road
        player.left = max(player.left, 90)
        player.right = min(player.right, 410)
        player.top = max(player.top, 0)
        player.bottom = min(player.bottom, HEIGHT)

        # Spawn enemy cars
        spawn_timer += 1

        if spawn_timer > 55:
            enemy_x = random.choice([120, 200, 280, 360])
            enemy = pygame.Rect(enemy_x, -100, 50, 90)
            enemies.append(enemy)
            spawn_timer = 0

        # Move enemy cars
        for enemy in enemies:
            enemy.y += enemy_speed

            if player.colliderect(enemy):
                game_over = True

        # Remove cars outside screen
        for enemy in enemies[:]:
            if enemy.top > HEIGHT:
                enemies.remove(enemy)
                score += 1

        # Increase difficulty
        enemy_speed = 5 + score // 5

        # Draw everything
        draw_road()

        draw_car(player, BLUE)

        for enemy in enemies:
            draw_car(enemy, RED)

        # Score display
        score_text = font.render(
            f"Score: {score}", True, WHITE
        )
        screen.blit(score_text, (15, 15))

    else:

        # Game over screen
        screen.fill(BLACK)

        title = font.render("GAME OVER!", True, RED)
        final_score = font.render(
            f"Score: {score}", True, WHITE
        )
        restart = small_font.render(
            "Press R to Restart", True, YELLOW
        )

        screen.blit(title, (150, 250))
        screen.blit(final_score, (180, 320))
        screen.blit(restart, (165, 390))

    pygame.display.update()

pygame.quit()
sys.exit()
